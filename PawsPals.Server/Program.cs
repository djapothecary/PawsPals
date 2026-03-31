using System.ComponentModel;
using System.Net.Http.Headers;
using System.Net.WebSockets;
using System.Reflection.Metadata;
using System.Security.Claims;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.StackExchangeRedis;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.VectorData;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Microsoft.OpenApi.Models;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;
using OllamaSharp;
using PawsPals.Infrastructure;
using PawsPals.Infrastructure.Data;
using PawsPals.Server.Endpoints;
using PawsPals.ServiceDefaults;
using Refinery.AI.Plugins;
using Refinery.Core.Configurations;
using Refinery.Core.Entities;
using Refinery.Infrastructure.Data;
using Refinery.Infrastructure.Extensions;
using Refinery.Infrastructure.Handlers;
using Refinery.Infrastructure.Hubs;
using Scalar.AspNetCore;
using Spectre.Console;
using StackExchange.Redis;
using RedisOptions = Refinery.Core.Configurations.RedisOptions;

System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();

//  --- 0.  Setup logging before builder    ---
using ILoggerFactory factory = LoggerFactory.Create(loggingBuilder =>
{
    loggingBuilder.AddConsole();
    loggingBuilder.SetMinimumLevel(LogLevel.Information);
});

ILogger logger = factory.CreateLogger("PawsPals_Logger");

var builder = WebApplication.CreateBuilder(args);

//  --- 1.  CONFIGURATION & OPTIONS     ---
builder.Services.AddTransient<LoggingDelegatingHandler>();
builder.Services.Configure<TestingSettings>(builder.Configuration.GetSection("Testing"));

//  --- 2.  SQL SERVER & IDENTITY   ---
var dbSettings = builder.Configuration.GetSection("DatabaseSettings");
bool useInMemory = dbSettings.GetValue<bool>("UseInMemory");

builder.Services.AddDbContext<PawsPalsDbContext>(options =>
{
    if (useInMemory)
    {
        //  2a. IN-MEMORY BYPASS (Ideal for testing/rapid UI iteration)
        options.UseInMemoryDatabase("PawsPalsInternalDb");
        logger.LogInformation("Database Provider: IN_MEMORY DATABASE ACTIVE");
    }
    else
    {
        //  2b. SQL SERVER (Production-Hardened)
        var connectionString = builder.Environment.IsDevelopment()
            ? builder.Configuration.GetConnectionString("DevConn")
            : builder.Configuration.GetConnectionString("ProdConn");

        options.UseSqlServer(connectionString, x =>
        {
            //  Support for NetTopologySuite (Spatial Data)
            x.UseNetTopologySuite();

            //  Resilience: Auto-retry on transient failures (Microsoft best practice)
            x.EnableRetryOnFailure(maxRetryCount: 5, maxRetryDelay: TimeSpan.FromSeconds(30), errorNumbersToAdd: null);
        })
        .ConfigureWarnings(warnings => warnings.Ignore(RelationalEventId.PendingModelChangesWarning));


        logger.LogInformation($"Database Provider: SQL SERVER ({(builder.Environment.IsDevelopment() ? "Dev" : "Prod")})");
    }
});

//  Database Dependicy Injection Forwarding - allows us to inject the concrete PawsPalsDbContext where Refinery's services expect the abstract RefineryDbContext
builder.Services.AddScoped<RefineryDbContext>(provider => provider.GetRequiredService<PawsPalsDbContext>());


//  --- 3.  REGISTER IDENTITY (Required for UserManager<User>)  ---

//  Add SignalR backplane and Redis Output Cache
var redisSettings = builder.Configuration.GetSection("RedisOptions").Get<RedisOptions>();
var jwtSettings = builder.Configuration.GetSection("JwtOptions").Get<JwtOptions>();

//  Explicitly tell IdentityCore to use the JWT Scheme
builder.Services.AddIdentityCore<User>(options =>
{
    //  Disable all 'SignIn' blockers during development
    //  TODO:   Feature:    make this a toggle in appsettings or otherwise change as development continues
    options.SignIn.RequireConfirmedAccount = false;
    options.SignIn.RequireConfirmedEmail = false;
    options.SignIn.RequireConfirmedPhoneNumber = false;
    options.User.RequireUniqueEmail = true;

    //  Disable 'Lockout' for testing
    options.Lockout.AllowedForNewUsers = false;
})
.AddEntityFrameworkStores<PawsPalsDbContext>()
.AddDefaultTokenProviders();

builder.Services.AddAuthentication(options =>
{
    //  Force the API to use JWT Bearer as the default for everything
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        //  Standardize these to match AuthService claims
        NameClaimType = "sub",
        RoleClaimType = "role",

        ValidateIssuer = true,
        ValidIssuer = jwtSettings?.Issuer,
        ValidateAudience = true,
        ValidAudience = jwtSettings?.Audience,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings!.Key)),
        ClockSkew = TimeSpan.Zero
    };

    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = context =>
        {
            //  If the middleware validated the token, FORCIBLY hydrate the identity.
            if (context.Principal?.Identity is ClaimsIdentity claimsIdentity)
            {
                //  must provide an explicit AuthenticationType ("Bearer")
                //  .Net returns IsAuthenticated = false if this string is null or empty.
                var reinforceIdentity = new ClaimsIdentity(
                    claimsIdentity.Claims,
                    "Bearer",
                    "sub",
                    "role"
                );

                var reinforcedPrincipal = new ClaimsPrincipal(reinforceIdentity);

                //  Update the context principal for the rest of the middleware
                context.Principal = reinforcedPrincipal;

                //  CRITICAL:  Forcibly update the HttpContext User right now.
                //  This prevents IdentityCore from clobbering the user later.
                context.HttpContext.User = reinforcedPrincipal;
            }

            logger.LogInformation("NEURAL LINK: Principal Reinforced.");
            return Task.CompletedTask;
        },
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];

            //  If the request is for the hub...
            var path = context.HttpContext.Request.Path;

            //  Use a broader path check for the hub
            if (!string.IsNullOrEmpty(accessToken) && path.Value!.Contains("/hubs/"))
                context.Token = accessToken;

            return Task.CompletedTask;
        }
    };
});

builder.Services.AddOptions<JwtOptions>()
    .Bind(builder.Configuration.GetSection("Jwtoptions"))
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddOptions<ExternalAuthOptions>()
    .Bind(builder.Configuration.GetSection(ExternalAuthOptions.SectionName))
    .ValidateOnStart();

//  --- 4.  REDIS & SIGNALR BACKPLANE   ---
//  Ensure that the Aspire-provided connection string is primarily used.
var redisConnectionString = builder.Configuration.GetConnectionString("redis-cache")
                            ?? redisSettings?.ConnectionString
                            ?? "localhost:6379";

builder.Services.AddSignalR()
    .AddStackExchangeRedis(redisConnectionString, options =>
    {
        //  Use a safe default if redisSettings is null during bypass
        options.Configuration.ChannelPrefix = RedisChannel.Literal(redisSettings?.ChannelPrefix ?? "PAWSPALS_DEV");

    });

//  VITAL:  This Aspire method handles the internal wiring for the Store
builder.AddRedisOutputCache("redis-cache");

builder.Services.AddOutputCache(options =>
{
    //  Null-safe check for the expiration value
    int expiry = redisSettings?.DefaultExpirationMinutes ?? 5; // GEMINI FLAG: RedisOptions does not contain a definition for 'DefaultExpirationMinutes'
    options.AddBasePolicy(p => p.Expire(TimeSpan.FromMinutes(expiry)));
});

//  Add SignalR
builder.Services.AddSignalR(options =>
{
    options.EnableDetailedErrors = true;
    options.KeepAliveInterval = TimeSpan.FromSeconds(15);
    options.ClientTimeoutInterval = TimeSpan.FromSeconds(30);
    options.HandshakeTimeout = TimeSpan.FromSeconds(15);
})
.AddStackExchangeRedis(redisConnectionString, options =>
{
    //  Use a safe default if redisSettings is null during bypass
    options.Configuration.ChannelPrefix = RedisChannel.Literal(redisSettings?.ChannelPrefix ?? "PAWSPALS_DEV");

});

//  Register 'Core' Refinery services
//  this includes StatusNotifier, AutService, etc
builder.Services.AddRefineryCore();

builder.Services.AddAuthorizationBuilder()
    .SetDefaultPolicy(new AuthorizationPolicyBuilder(JwtBearerDefaults.AuthenticationScheme)
    .RequireAuthenticatedUser()
    .Build());

builder.Services.AddHealthChecks();

builder.AddServiceDefaults();

//  5.  --- OPENAPI / SWAGGER CONFIGURATION ---
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, canellationToken) =>
    {
        //  5a. Definer the Scheme (This is what the UI uses)
        var scheme = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Name = "Authorization",
            In = ParameterLocation.Header,
            Scheme = "Bearer",
            BearerFormat = "JWT",
            Description = "Institutional-Grade JWT. Usage: Bearer {token}"
        };

        //  5b. Add to Components
        document.Components ??= new OpenApiComponents();
        document?.Components?.SecuritySchemes?.Add("Bearer", scheme); // GEMINI FLAG: Is this too many "derefernce nulls"?

        // 5c. Apply globally via the Security Requirement
        var requirement = new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                },
                new List<string>() // FIXED: Must be a List<string>, not Array.Empty
            }
        };

        // FIXED: Ensure the list exists before adding to it (Prevents the null-dereference warning)
        document?.SecurityRequirements ??= new List<OpenApiSecurityRequirement>();
        document?.SecurityRequirements.Add(requirement);


        //  5d. Update Metadata for the Principal Engineer
        document?.Info.Title = "PAWSPALS: COMMAND CENTER API";
        document?.Info.Version = "v1.0.0";
        document?.Info.Description = "Hardened Geospatial & Concierge Infrastructure";   //  TODO:   Refactor:   consider renaming this

        return Task.CompletedTask;
    });
});

//  6.  --- HTTP & OLLAMA CONFIGURATIONS
builder.Services.AddHttpClient("OllamaClient", client =>
{
    client.BaseAddress = new Uri("http://127.0..0.1:11434");
    client.Timeout = TimeSpan.FromMinutes(5);
})
.AddHttpMessageHandler<LoggingDelegatingHandler>()
//  disable the "ServiceDefaults" resilience for this client
.RemoveAllLoggers() //  Optional:   this prevents duplicate logging, could add custom logging here
.AddStandardResilienceHandler(options =>
{
    //  Keep 5-minute limits
    options.TotalRequestTimeout.Timeout = TimeSpan.FromMinutes(5);
    options.AttemptTimeout.Timeout = TimeSpan.FromMinutes(5);

    //  SampleDuration must be at least 2x AttemptTimeout (300s * 2 = 600s)
    options.CircuitBreaker.SamplingDuration = TimeSpan.FromMinutes(10);

    //  make the Circuit Breaker less aggressive for local LLMs
    //  this prevents a "Circuit is open" error if on large request failes
    options.CircuitBreaker.FailureRatio = 0.9; //  only break if 90% of requests fail
    options.CircuitBreaker.MinimumThroughput = 10;   //  don't even start count until to requests

    //  disable retries (usually Better to let the user make an action like "Resend" for the LLM)
    options.Retry.MaxRetryAttempts = 1;
});

//  .NET automatically looks for Logging section in appsettings.json
builder.Logging.AddConfiguration(builder.Configuration.GetSection("Logging"));

//  add CORS policy to allow origins, methods and headers
builder.Services.AddCors(options =>
{
    //  the default app URL for a React app started with 'npm start'
    options.AddPolicy("RefineryPawsPals", policy =>
    {
        policy.WithOrigins(
            "https://localhost:58480",
            "https://localhost:7241",
            "http://localhost:5140",
            "http://localhost:5140",
            "tcp://localhost:64838",
            "tcp://localhost:64840",
            "http://localhost:5173",   //  local Vite's URL is currently "camped" and may be available
            "http://localhost:7241"
        )
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials();    //  MANDATORY for SignalR
    });
});

//  simple options class bound from configuration
builder.Services.Configure<SystemPromptConfiguration>(builder.Configuration.GetSection("Prompts"));

builder.Services.AddSingleton<IOllamaApiClient>(sp =>
{
    var httpClient = sp.GetRequiredService<IHttpClientFactory>().CreateClient("OllamaClient");
    return new OllamaApiClient(httpClient) { SelectedModel = "PawsPals3B" };
});

//  setup embedding generation using Ollama's mxbai-embed-large or similar
builder.Services.AddOllamaEmbeddingGenerator(
    modelId: "nomic-embed-text:v1.5",
    endpoint: new Uri("http://localhost:11434")
);

builder.Services.AddSingleton(sp =>
{
    //  the concrete OllamaApiClient implements IChatClient
    var ollamaClient = sp.GetRequiredService<IOllamaApiClient>();
    ollamaClient.SelectedModel = "PawsPals3B";

    //  explicitly treat it as an IChatClient from Microsoft.Extensions.AI
    IChatClient chatClient = new ChatClientBuilder((IChatClient)ollamaClient)
        .UseFunctionInvocation()
        .Build();

    //  now the Semantic Kernel bridge method is enabled
    return chatClient.AsChatCompletionService();
});

//  Embedding Generator - specify Type Arguments to resolve/prevent Inference errors
builder.Services.AddSingleton<IEmbeddingGenerator<string, Embedding<float>>>(sp =>
{
    var client = sp.GetRequiredService<IOllamaApiClient>();

    //  CRITICAL:   use a new client instance OR ensure the model is switched
    //  in 2026, it is safer to create a seperate client for embeddings
    //  to prevent model-switching race condition
    var httpClient = sp.GetRequiredService<IHttpClientFactory>().CreateClient("OllamaClient");
    var embedClient = new OllamaApiClient(httpClient) { SelectedModel = "nomic-embed-text:v1.5" };

    //  in OllamaSharp 5.x, the OllamaApiClient natively implements
    //  IEmbeddingGenerator<string, Embedding<float>>.
    //  A direct cast bypasses the broken extension method and its 'struct' constraint
    return embedClient;
});

//  TODO:   Feature:    Add GeoApify and/or yelp configuration here
//
//
//
//
//
//  End Geoapify/yelp configuration

builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();

//  TODO:   Feature:   consider implementing in SQL Server
var dbPath = builder.Configuration.GetValue<string>("StorageConfig:VectorDbPath");
//  for SQLite use, ensure directory exists
var directory = Path.GetDirectoryName(dbPath);
if (!string.IsNullOrEmpty(directory))
    Directory.CreateDirectory(directory);

builder.Services.AddSqliteVectorStore(_ => $"Data Source={dbPath}");

builder.Services.AddSingleton(sp =>
{
    var vectorStore = sp.GetRequiredService<VectorStore>();
    return vectorStore.GetCollection<string, KnowledgeRecord>("enhanced_knowledge");    //  may want to rename based on usage
});

//  add remaining services from RefineryServiceExtensions
builder.Services.AddRefineryRepositories();
// builder.Services.AddRefineryDiscovery(builder.Configuration);
builder.Services.AddRefineryIntels();
builder.Services.AddRefineryFinancials();
builder.Services.AddRefineryAI(builder.Configuration); //    debugging circular reference

//  TODO:   Feature:    Add Mock chatter service, register here or add Mock services to
var kernelBuilder = builder.Services.AddKernel();
kernelBuilder.Plugins.AddFromType<LearnedKnowledgePlugin>(); //    debugging circular reference
kernelBuilder.Plugins.AddFromType<MemoryPlugin>();
kernelBuilder.Plugins.AddFromType<TimePlugin>();
kernelBuilder.Plugins.AddFromType<WeatherPlugin>();

var app = builder.Build();

//  configure HSTS and HTTPS redirection
//  HSTS is a header sent by your .NET server to the browser (ReactJS frontend) that says: "For the next year, do not even attempt to talk to me over HTTP. Only use HTTPS."
//  Prevents Protocol Downgrade Attacks: It stops "Man-in-the-Middle" attackers from forcing a user’s browser to use unencrypted HTTP.
//  Cookie Protection: Since your JWTs and Refresh Tokens are the "keys to the kingdom," HSTS ensures those tokens are never accidentally sent over an unencrypted connection.
//  Trust & SEO: Browsers and search engines favor sites with HSTS. It signals that the "Adults are in the Room."
if (!app.Environment.IsDevelopment())
{
    // 1. Force the browser to use HTTPS for a set duration (e.g., 30 days)
    // 2. IncludeSubDomains: Applies to api.meatup.com and meatup.com
    // 3. Preload: Allows your site to be included in the global HSTS preload list
    app.UseHsts();
}
app.UseHttpsRedirection();

// app.UseExceptionHandler();
app.UseStaticFiles();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    //  seed the database in Development
    using var scope = app.Services.CreateScope();
    var context = scope.ServiceProvider.GetRequiredService<PawsPalsDbContext>(); // GEMINI FLAG: The type or namespace name 'PawsPalsDbContext' could not be found (are you missing a using directive or an assembly reference?)
    await DbInitializer.InitializeAsync(context); // GEMINI FLAG: This exists in PawsPals.Infrastructure.Data (PawsPals.Infrastructure project is not getting referenced)

    // This generates the JSON file at /openapi/v1.json
    app.MapOpenApi();
    app.MapScalarApiReference();
}
// VITAL: This has to be added this BEFORE Authentication/Authorization
app.UseWebSockets();
app.UseCors("RefineryPawsPals");

app.UseAuthentication();
app.UseAuthorization();

app.UseOutputCache();

//app.MapDefaultEndpoints();
app.MapPawsPalsEndpoints();

app.MapHub<RefineryHub>("/hubs/refinery");

app.UseDefaultFiles();

app.MapFallbackToFile("/index.html");

app.Run();
