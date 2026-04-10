using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using IChatService = Refinery.Core.Interfaces.IChatService;
using StreamingChatRequest = Refinery.Core.Records.StreamingChatRequest;

namespace PawsPals.Server.Endpoints
{
    public class ChatEndpoints
    {
        public static void MapEndpoints(IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("api/chat");

            //  POST /send
            group.MapPost("/send", async (
                [FromBody] StreamingChatRequest request,
                ClaimsPrincipal user,
                IChatService chatService,
                ILogger<ChatEndpoints> logger) =>
            {
                try
                {
                    var userId = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.FindFirstValue("sub");
                    if (string.IsNullOrEmpty(userId))
                        return Results.Unauthorized();

                    //  This method returns immediately while spinnging off the AI task in the background
                    var responseMessage = await chatService.SendChatMessageAsync(userId, request);

                    //  We return a 202 Accepted because the actual AI response will come via SignalR
                    return Results.Accepted(value: new { message = responseMessage });
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "[CHAT_ENDPOINT] Error initiating chat stream for user.");
                    return Results.Problem("Could not initiate nueral link.", statusCode: 500);
                }
            });
        }
    }
}