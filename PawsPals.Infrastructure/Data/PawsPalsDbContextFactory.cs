using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using Refinery.Core.Configurations;

namespace PawsPals.Infrastructure.Data
{
    /// <summary>
    /// This factory is used EXCLUSIVELY by the EF Core CLI (dotnet ef migration add).
    /// It prevents the tooling from needing to boot up the entire Aspire/Dapr web host.
    /// </summary>
    public class PawsPalsDbContextFactory : IDesignTimeDbContextFactory<PawsPalsDbContext>
    {
        // private readonly DatabaseSettings? _dbSettings;

        // public PawsPalsDbContextFactory(
        //     IOptions<DatabaseSettings> settings
        // )
        // {
        //     _dbSettings = settings.Value;
        // }

        public PawsPalsDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<PawsPalsDbContext>();

            //  TODO:   Refactor:   set this up to be production ready and read from a settings file
            //  ARCHITECT'S NOTE:   this hardcoded string is ONLY use by the
            //  migration tool on the local dev machine, not by the production app.
            var connectionString = "Data Source=UX582\\CARBONRC;Initial Catalog=PawsPalsDev;Integrated Security=True;Encrypt=False";

            optionsBuilder.UseSqlServer(connectionString, x => x.UseNetTopologySuite())
                .ConfigureWarnings(warnings => warnings.Ignore(RelationalEventId.PendingModelChangesWarning));

            //  Return a dummy settings object or handle null in the DbContext constructor
            return new PawsPalsDbContext(optionsBuilder.Options);
        }
    }
}