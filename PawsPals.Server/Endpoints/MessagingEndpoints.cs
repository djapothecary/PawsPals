using System.Net;
using System.Security.Cryptography.X509Certificates;
using Azure;
using Microsoft.AspNetCore.Mvc;
using Refinery.Core.DTOs;
using Refinery.Core.Interfaces;
using Refinery.Core.Records;
using Refinery.Core.Services;

namespace PawsPals.Server.Endpoints
{
    public class Messagingendpoints
    {
        public static void MapEndpoints(IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("api/messaging");

            group.MapGet("/history/{partnerId}", async (
                string partnerId,
                IMessageService messageService,
                ILogger<MessageService> logger) =>
            {
                try
                {
                    var messages = await messageService.GetThreadAsync(partnerId);

                    //  TODO:   Refactor: might need to return DirectMessage object
                    if (messages == string.Empty)
                        return Results.Problem("There were no Direct Messages found for that pal.");

                    return Results.Ok(messages);
                }
                catch (Exception ex)
                {
                    logger.LogError("[SYSTEM_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred while trying to found pal messages.", statusCode: 500);
                }
            });
        }
    }
}