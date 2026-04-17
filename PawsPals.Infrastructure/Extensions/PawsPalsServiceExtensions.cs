
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Microsoft.OpenApi.Models;
using PawsPals.Core.Interfaces;
using PawsPals.Core.Services;
using PawsPals.Infrastructure.Data;
using PawsPals.Infrastructure.Repositories;
using Refinery.Core.Configurations;
using Refinery.Core.Entities;
using Refinery.Infrastructure.Data;
using StackExchange.Redis;
using RedisOptions = Refinery.Core.Configurations.RedisOptions;

namespace PawsPals.Infrastructure.Extensions
{
    public static class PawsPalsServiceExtensions
    {
        /// <summary>
        /// Configure the database and DI forwarding
        /// Uses IHostApplicationBuilder so it can be
        /// shared seamlessly between webAPI and Console Apps.
        /// </summary>
        public static IHostApplicationBuilder AddPawsPalsDatabase(
            this IHostApplicationBuilder builder,
            ILogger logger)
        {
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

            return builder;
        }

        /// <summary>
        /// Configure Identity services.
        /// Uses IHostApplicationBuilder so it can be
        /// shared seamlessly between webAPI and Console Apps.
        /// </summary>
        /// <param name="builder"></param>
        /// <param name="logger"></param>
        /// <param name="redisSettings"></param>
        /// <param name="jwtSettings"></param>
        /// <returns></returns>
        public static IHostApplicationBuilder AddPawsPalsIdentity(
            this IHostApplicationBuilder builder,
            ILogger logger,
            RedisOptions redisSettings,
            JwtOptions jwtSettings)
        {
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

            return builder;
        }

        /// <summary>
        /// Configure Redis and SignalR backplanes
        /// Uses IHostingApplicationBuilder so it can be
        /// shared seamlessly between webAPI and Console Apps.
        /// </summary>
        /// <param name="builder"></param>
        /// <param name="logger"></param>
        /// <returns></returns>
        public static IHostApplicationBuilder AddPawsPalsBackPlanes(
            this IHostApplicationBuilder builder,
            ILogger logger,
            RedisOptions redisSettings
        )
        {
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

            return builder;
        }

        /// <summary>
        /// Configure OPENAPI and SWAGGER for PawsPals.
        /// Uses IHostingApplicationBuilder so it can be
        /// shared seamlessly between webAPI and Console Apps.
        /// </summary>
        /// <param name="builder"></param>
        /// <param name="logger"></param>
        /// <returns></returns>
        public static IHostApplicationBuilder AddPawsPalsOpenAPISwagger(
            this IHostApplicationBuilder builder,
            ILogger logger
        )
        {
            builder.Services.AddOpenApi(options =>
            {
                options.AddDocumentTransformer((document, context, canellationToken) =>
                {
                    //  5a. Define the Scheme (This is what the UI uses)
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

            return builder;
        }

        public static IHostApplicationBuilder AddPawsPalsRepositories(this IHostApplicationBuilder builder)
        {
            builder.Services.AddScoped<IPetProfileRepository, PetProfileRepository>();

            return builder;
        }

        public static IHostApplicationBuilder AddPawsPalsServices(this IHostApplicationBuilder builder)
        {
            builder.Services.AddScoped<IPetProfileService, PetProfileService>();

            return builder;
        }

    }
}