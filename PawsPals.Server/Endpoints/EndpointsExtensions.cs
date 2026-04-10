namespace PawsPals.Server.Endpoints
{
    public static class EndpointsExtensions
    {
        public static void MapPawsPalsEndpoints(this IEndpointRouteBuilder app)
        {
            //  Register all endpoints in one file
            AuthEndpoints.MapEndpoints(app);
            ChatEndpoints.MapEndpoints(app);
            Messagingendpoints.MapEndpoints(app);
            ProfileEndpoints.MapEndpoints(app);
            RegistrationEndpoints.MapEndpoints(app);
            UserProfileUpdateEndpoints.MapEndpoints(app);
        }
    }
}