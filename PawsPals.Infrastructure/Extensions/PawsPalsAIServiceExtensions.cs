
using System.Reflection.Metadata.Ecma335;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Microsoft.OpenApi.Models;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;
using OllamaSharp;
using PawsPals.Infrastructure.Data;
using Refinery.Core.Configurations;
using Refinery.Core.Entities;
using Refinery.Infrastructure.Data;
using Refinery.Infrastructure.Handlers;
using StackExchange.Redis;
using RedisOptions = Refinery.Core.Configurations.RedisOptions;

namespace PawsPals.Infrastructure.Extensions
{
    public static class PawsPalsAIServiceExtensions
    {
        /// <summary>
        /// Configure the Ollama LLM Service
        /// Uses IHostApplicationBuilder so it can be
        /// shared seamlessly between webAPI and Console Apps.
        /// </summary>
        public static IHostApplicationBuilder AddPawsPalsOllamaService(
            this IHostApplicationBuilder builder,
            ILogger logger
        )
        {
            builder.Services.AddHttpClient("OllamaClient", client =>
            {
                client.BaseAddress = new Uri("http://127.0.0.1:11434");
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

            return builder;
        }

        public static IHostApplicationBuilder AddPawsPalsOllamEmbedGen(
            this IHostApplicationBuilder builder,
            ILogger logger
        )
        {
            //  setup embedding generation using Ollama's mxbai-embed-large or similar
            builder.Services.AddOllamaEmbeddingGenerator(
                modelId: "nomic-embed-text:v1.5",
                endpoint: new Uri("http://localhost:11434")
            );

            // Used automatically by ChatService, ChatHistorySummarizer, and standard SK Prompts
            builder.Services.AddSingleton<IChatCompletionService>(sp =>
            {
                // Create a dedicated client instance to guarantee thread safety!
                var factory = sp.GetRequiredService<IHttpClientFactory>();
                var httpClient = factory.CreateClient("OllamaClient");
                var ollamaClient = new OllamaApiClient(httpClient) { SelectedModel = "PawsPals3B" };

                IChatClient chatClient = new ChatClientBuilder((IChatClient)ollamaClient)
                    .UseFunctionInvocation()
                    .Build();

                return chatClient.AsChatCompletionService();
            });

            // 2. The Vision Bouncer (Keyed)
            // Used ONLY by SafeContentService
            builder.Services.AddKeyedSingleton<IChatCompletionService>("BellaVision", (sp, key) =>
            {
                // Create a completely separate client instance for the bouncer!
                var factory = sp.GetRequiredService<IHttpClientFactory>();
                var httpClient = factory.CreateClient("OllamaClient");
                var ollamaClient = new OllamaApiClient(httpClient) { SelectedModel = "BellaVision" };

                IChatClient chatClient = new ChatClientBuilder((IChatClient)ollamaClient)
                    // Note: You can remove .UseFunctionInvocation() here.
                    // The vision bouncer shouldn't be calling tools, it just says SAFE/UNSAFE!
                    .Build();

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

            return builder;
        }
    }
}