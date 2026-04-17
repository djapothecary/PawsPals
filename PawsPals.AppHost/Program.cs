using System.Reflection;
using Aspire.Hosting;
using Aspire.Hosting.Redis;

var builder = DistributedApplication.CreateBuilder(args);

var redis = builder.AddRedis("redis-cache");

//var ollama = builder.AddExternalService("OllamaEndpoint", "http://localhost:11434");

var backend = builder.AddProject<Projects.PawsPals_Server>("pawspals-server")
                //.WithReference(ollama)
                .WithReference(redis)   //      injects connection strings automatically
                .WithDaprSidecar()
                .WithExternalHttpEndpoints();

builder.AddNpmApp("pawspalsfrontend", "../pawspals.client", "dev")
        //.WithReference(backend)
        // .WithHttpEndpoint(port: 58480, env: "PORT")
        .WithHttpEndpoint(port: 62410, env: "PORT")
        .WithExternalHttpEndpoints()
        .WithEnvironment("VITE_API_URL", backend.GetEndpoint("http"));

builder.Build().Run();
