using System.Net;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.Mvc;
using Refinery.Core.DTOs;
using Refinery.Core.Interfaces;
using Refinery.Core.Records;
using Refinery.Core.Services;

namespace PawsPals.Server.Endpoints
{
    public class RegistrationEndpoints
    {
        public static void MapEndpoints(IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("api/register");

            // POST /register
            group.MapPost("/", async (
                [FromBody] RegisterRequest request,
                IRegistrationService registrationService,
                ILogger<RegistrationEndpoints> logger) =>
            {
                try
                {
                    var response = await registrationService.RegisterAsync(request);
                    if (!response.Success)
                        //  Always return a clean DTO, never a system object
                        return Results.BadRequest(new { message = response.Message });

                    return Results.Ok(response);
                }
                catch (Exception ex)
                {
                    logger.LogError("[REGISTRATION_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during registration.", statusCode: 500);
                }
            });
        }
    }
}