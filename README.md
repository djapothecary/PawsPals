# PawsPals

A social app for dog owners, built with .NET 10 and React on top of [The Refinery](https://github.com/djapothecary/Refinery), a set of reusable .NET libraries.

## What works

- Registration and login with JWTs, and separate profiles for the owner and the pet
- Private messages between users over SignalR
- An AI chat that streams replies from a local Ollama model, with Semantic Kernel plugins for memory, time and weather

The database also has spatial models for "hydrant marks" (places a dog has been) and lost-and-found reports. They have no API or screens yet, and neither does matching.

## Projects

| Project | Purpose |
| --- | --- |
| `pawspals.client` | React 19, TypeScript and Material UI |
| `PawsPals.Server` | Minimal API endpoints and startup |
| `PawsPals.Core` | Pet profiles and other PawsPals-specific types |
| `PawsPals.Infrastructure` | EF Core database, migrations and service registration |
| `PawsPals.AppHost` | .NET Aspire host that starts the server, client and Redis together |
| `PawsPals.ServiceDefaults` | Shared telemetry, health checks and resilience |

## Run it locally

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download) and [Node.js](https://nodejs.org). Messaging and chat also need Redis on `localhost:6379`, and chat needs [Ollama](https://ollama.com). Development has been on Windows only.

1. Clone this repository and The Refinery side by side, then pack The Refinery:

   ```powershell
   git clone https://github.com/djapothecary/Refinery.git
   git clone https://github.com/djapothecary/PawsPals.git
   ./Refinery/pack.ps1
   cd PawsPals
   ```

2. Create a signing key for login tokens. The server won't start without one.

   ```powershell
   $key = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
   dotnet user-secrets set "JwtOptions:Key" $key --project PawsPals.Server
   ```

3. Start the server with an in-memory database:

   ```powershell
   $env:DatabaseSettings__UseInMemory = 'true'
   dotnet run --project PawsPals.Server
   ```

4. In a second terminal, start the client:

   ```powershell
   cd pawspals.client
   npm ci
   $env:VITE_API_URL = 'http://localhost:5085'
   npm run dev
   ```

To use SQL Server instead, skip the `UseInMemory` line and set `ConnectionStrings:DevConn`.

Chat expects two Ollama models: `nomic-embed-text:v1.5`, and one named `PawsPals3B`, which you create from a base model of your choice with `ollama create`.

`StorageConfig` in `PawsPals.Server/appsettings.json` points to folders under `C:\Source`. Change those paths if you keep your code elsewhere.

## Secrets

Keep keys out of `appsettings.json`. Use `dotnet user-secrets` for local development, as above. Place search is switched off, but its keys go in `Refinery:ExternalApis:Geoapify:ApiKey` and `Refinery:ExternalApis:Yelp:ApiKey`.
