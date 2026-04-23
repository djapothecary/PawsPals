using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.VectorData;
using Microsoft.SemanticKernel;
using OllamaSharp;
using PawsPals.Core.Interfaces;
using PawsPals.Core.Services;
using PawsPals.Infrastructure.Data;
using PawsPals.Infrastructure.Extensions;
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
builder.AddPawsPalsDatabase(logger);

//  Database Dependicy Injection Forwarding - allows us to inject the concrete PawsPalsDbContext where Refinery's services expect the abstract RefineryDbContext
builder.Services.AddScoped<RefineryDbContext>(provider => provider.GetRequiredService<PawsPalsDbContext>());

//  --- 3.  REGISTER IDENTITY (Required for UserManager<User>)  ---

//  Add SignalR backplane and Redis Output Cache
var redisSettings = builder.Configuration.GetSection("RedisOptions").Get<RedisOptions>();
var jwtSettings = builder.Configuration.GetSection("JwtOptions").Get<JwtOptions>();
builder.AddPawsPalsIdentity(logger, redisSettings!, jwtSettings!);

//  --- 4.  REDIS & SIGNALR BACKPLANE   ---
builder.AddPawsPalsBackPlanes(logger, redisSettings!);

//  Register 'Core' Refinery services
//  this includes StatusNotifier, AutService, etc
builder.Services.AddRefineryCore();

//  Add PawsPals Repositories and Services
builder.AddPawsPalsServices();
builder.AddPawsPalsRepositories();

builder.Services.AddAuthorizationBuilder()
    .SetDefaultPolicy(new AuthorizationPolicyBuilder(JwtBearerDefaults.AuthenticationScheme)
    .RequireAuthenticatedUser()
    .Build());

builder.Services.AddHealthChecks();

builder.AddServiceDefaults();

//  5.  --- OPENAPI / SWAGGER CONFIGURATION ---
builder.AddPawsPalsOpenAPISwagger(logger);

//  6.  --- HTTP & OLLAMA CONFIGURATIONS
builder.AddPawsPalsOllamaService(logger);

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
            "https://localhost:62410",
            "https://localhost:7241",
            "https://localhost:5140",
            "http://localhost:5140",
            "tcp://localhost:64838",
            "tcp://localhost:64840",
            "http://localhost:5173",   //  local Vite's URL is currently "camped" and may be available
            "http://localhost:5174",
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

//  7.  --- OLLAMA VECTOR EMBEDDING ---
builder.AddPawsPalsOllamEmbedGen(logger);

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
// var kernelBuilder = builder.Services.AddKernel();
// kernelBuilder.Plugins.AddFromType<LearnedKnowledgePlugin>(); //    debugging circular reference
// kernelBuilder.Plugins.AddFromType<MemoryPlugin>();
// kernelBuilder.Plugins.AddFromType<TimePlugin>();
// kernelBuilder.Plugins.AddFromType<WeatherPlugin>();

builder.Services.AddTransient<Kernel>(sp =>
{
    //  1.  Resolve plugins using the SCOPED provider (sp)
    var learnedKnowledge = sp.GetRequiredService<LearnedKnowledgePlugin>();
    var memory = sp.GetRequiredService<MemoryPlugin>();
    var time = sp.GetRequiredService<TimePlugin>();
    var weather = sp.GetRequiredService<WeatherPlugin>();

    //  2.  Build the plugin collection manually
    var plugins = new KernelPluginCollection
    {
        KernelPluginFactory.CreateFromObject(learnedKnowledge),
        KernelPluginFactory.CreateFromObject(memory),
        KernelPluginFactory.CreateFromObject(time),
        KernelPluginFactory.CreateFromObject(weather)
    };

    //  3.  Return a fresh, perfectly scoped Kernel
    //  Passing 'sp' to the Kernel ensures any future internal Semantic Kernel
    //  resolutions use thse scope too
    return new Kernel(sp, plugins);
});

var app = builder.Build();

// 1. FORWARDED HEADERS: Must be first so HTTPS redirection knows the real protocol
app.UseForwardedHeaders();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // Seed the database in Development
    using var scope = app.Services.CreateScope();
    var context = scope.ServiceProvider.GetRequiredService<PawsPalsDbContext>();
    await DbInitializer.InitializeAsync(context);

    // It is cleaner to map these Dev tools down with the other endpoints,
    // but adding them to the pipeline here is completely valid in .NET 10.
    app.MapOpenApi();
    app.MapScalarApiReference();
}
else
{
    // 2. ERROR HANDLING & HSTS
    // app.UseExceptionHandler("/Error");
    app.UseHsts();
    // 3. HTTPS REDIRECTION
    app.UseHttpsRedirection();
}


// 4. STATIC FILES (React Frontend)
// VITAL: DefaultFiles must come before StaticFiles!
app.UseDefaultFiles();
app.UseStaticFiles();

// 5. WEBSOCKETS (SignalR infrastructure)
app.UseWebSockets();

// 6. ROUTING (Explicitly mapping the route data for CORS)
app.UseRouting();

// 7. CORS (Must be after Routing, before Auth)
app.UseCors("RefineryPawsPals");

// 8. AUTHENTICATION & AUTHORIZATION
app.UseAuthentication();
app.UseAuthorization();

// 9. OUTPUT CACHING (After AuthZ so private data isn't cached globally)
app.UseOutputCache();

// 10. ENDPOINTS
app.MapPawsPalsEndpoints();
app.MapHub<RefineryHub>("/hubs/refinery");

// 11. SPA FALLBACK (Must be absolute last)
// If the request didn't match an API route or a static file, hand it to React router
app.MapFallbackToFile("/index.html");

app.Run();
