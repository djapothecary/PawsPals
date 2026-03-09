using Microsoft.Extensions.Hosting;

System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();

var builder = Host.CreateApplicationBuilder(args);