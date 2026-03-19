using System.Net;
using System.Security.Cryptography.X509Certificates;
using Refinery.Core.DTOs;
using Refinery.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace PawsPals.Server.MapDefaultEndpoints
{
    public static class AuthEndpoints
    {
        public static RouteGroupBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("api/auth");

            // POST /register
            group.MapPost("/register", async (
                [FromBody] RegisterRequest request,
                IAuthService authService,
                ILogger<AuthService> logger) =>
            {
                try
                {
                    var response = await authService.RegisterAsync(request);
                    if (!response.Success)
                        //  Always return a clean DTO, never a system object
                        return Results.BadRequest(new { message = response.Message });

                    return Results.Ok(response);
                }
                catch (Exception ex)
                {
                    logger.LogError("[AUTH_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during authentication.", statusCode: 500);
                }
            });

            //  POST /login
            group.MapPost("/login", async (
                [FromBody] LoginRequest request,
                IAuthService authService,
                ILogger<AuthService> logger) =>
            {
                try
                {
                    var response = await authService.LoginAsync(request);
                    if (!response.Success)
                        //  Always return a clean DTO, never a system object
                        return Results.UnAuthorized();

                    return Results.Ok(response);
                }
                catch (Exception ex)
                {
                    logger.LogError("[AUTH_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during authentication.", statusCode: 500);
                }
            });

            //  POST /update
            group.MapPost("/update", async (
                [FromBody] UserProfileUpdate userProfile,
                IAuthService authService,
                ILogger<AuthService> logger) =>
            {
                try
                {
                    //  TODO:   Refactor:   fully implement update endpoint
                    return Results.Ok();
                }
                catch (Exception ex)
                {
                    logger.LogError("[AUTH_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during authentication.", statusCode: 500);
                }
            });

            //  POST /refresh
            group.MapPost("/refresh", async (
                [FromBody] TokenRequest request,
                IAuthService authService,
                ILogger<AuthService> logger) =>
            {
                try
                {
                    var response = await authService.RefreshTokenAsync(request);
                    if (!response.Success)
                        //  Always return a clean DTO, never a system object
                        return UnAuthorized(new { message = response.Message });

                    return Results.Ok(response);
                }
                catch (Exception ex)
                {
                    logger.LogError("[AUTH_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during authentication.", statusCode: 500);
                }
            });

            //  POST /forgot
            group.MapPost("/forgot", async (
                [FromBody] ForgotPasswordRequest request,
                IAuthService authService,
                ILogger<AuthService> logger) =>
            {
                try
                {
                    var response = await authService.InitiatPasswordResetAsync(request);
                    if (!response.Success)
                        //  Always return a clean DTO, never a system object
                        return Results.BadRequest(new { message = response.Message });

                    return Results.Ok(response); // TODO:   Refactor:   check message returned, may want to change to "Email has been sent"
                    //  buy saying "Email sent" The Refinery is neither confirming nor denying the username is valid
                }
                catch (Exception ex)
                {
                    logger.LogError("[AUTH_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during authentication.", statusCode: 500);
                }
            });

            return group;
        }
    }
}