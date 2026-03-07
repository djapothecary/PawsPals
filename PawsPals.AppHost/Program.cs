var builder = DistributedApplication.CreateBuilder(args);

builder.AddProject<Projects.PawsPals_Server>("pawspals-server");

builder.Build().Run();
