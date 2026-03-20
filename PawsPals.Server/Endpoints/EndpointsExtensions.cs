using PawsPals.Server.MapDefaultEndpoints;

namespace PawsPals.Server.Endpoints
{
    public static class EndpointsExtensions
    {
        public static void MapPawsPalsEndpoints(this IEndpointRouteBuilder app)
        {
            //  Register all endpoints in one file
            app.MapAuthEndpoints();
        }
    }
}