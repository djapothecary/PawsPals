using System.Reflection.Metadata;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using PawsPals.Core.Entities;
using Refinery.Core.Configurations;
using Refinery.Core.Entities;
using Refinery.Core.Enums;
using Refinery.Infrastructure.Data;

namespace PawsPals.Infrastructure.Data
{
    public class PawsPalsDbContext : RefineryDbContext
    {
        public DbSet<PetProfile> PetProfiles { get; set; }
        public DbSet<HydrantMark> HydrantMarks { get; set; }
        public DbSet<PawsLocation> PawsLocations { get; set; }
        public DbSet<LostAndFoundReport> LostAndFoundReports { get; set; }
        public DbSet<PetProfilePicture> PetProfilePictures { get; set; }

        private readonly DatabaseSettings? _dbSettings;

        //  1.  Primary Constructor for Runtime (Dependency Injection)
        public PawsPalsDbContext(
            DbContextOptions<PawsPalsDbContext> options,
            IOptions<DatabaseSettings> settings
        ) : base((DbContextOptions)options)
        {
            _dbSettings = settings.Value;
        }

        //  2.  Secondary Constructor for Design-Time(Migrations)
        //  EF Core Migrations tool often needs this to spin up the context
        //  without having the full IOptions container available.
        public PawsPalsDbContext(DbContextOptions<PawsPalsDbContext> options) : base((DbContextOptions)options)
        { }

        protected PawsPalsDbContext(DbContextOptions options) : base(options)
        { }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            //  1.  Let the Refinery define it's core rules first
            base.OnModelCreating(builder);

            if (Database.ProviderName != "Microsoft.EntityFrameworkCore.InMemory")
            {
                //  Add the 'Paws' flavor
                builder.Entity<PetProfile>(entity =>
                {
                    entity.HasKey(p => p.Id);
                    //  1.  Many relationship (One human, many pets)
                    entity.HasOne<User>()
                        .WithMany()
                        .HasForeignKey(p => p.RefineryUserId)
                        .OnDelete(DeleteBehavior.ClientCascade);
                });

                builder.Entity<PetProfilePicture>(entity =>
                {
                    entity.Property(p => p.SafetyStatus)
                        .HasConversion<string>()
                        .HasMaxLength(20);
                });

                builder.Entity<HydrantMark>(entity =>
                {
                    entity.HasKey(h => h.Id);
                    entity.Property(h => h.Id).HasMaxLength(128);

                    entity.Property(entity => entity.Coordinates).HasColumnType("geography");
                    //  TODO:   Refactor: to resolve .IsSpatial() indexing
                    // Inside your future migration file:
                    // migrationBuilder.Sql("CREATE SPATIAL INDEX SPATIAL_HydrantMarks_Coordinate ON HydrantMarks(Coordinate);");

                });

                //  TPT (Table-Per-Type) Inheritance For PawsLocation
                builder.Entity<PawsLocation>().ToTable("PawsLocations");

                builder.Entity<LostAndFoundReport>(entity =>
                {
                    entity.HasKey(h => h.Id);
                    entity.Property(h => h.Id).HasMaxLength(128);

                    // 1. Spatial Telemetry (Remains the same)
                    entity.Property(e => e.LastSeenLocation).HasColumnType("geography");
                    //  TODO:   Refactor: to resolve .IsSpatial() indexing
                    // Inside your future migration file:
                    // migrationBuilder.Sql("CREATE SPATIAL INDEX SPATIAL_HydrantMarks_Coordinate ON HydrantMarks(Coordinate);");

                    entity.Property(e => e.RecoveryLocation).HasColumnType("geography");
                    //  TODO:   Refactor: to resolve .IsSpatial() indexing
                    // Inside your future migration file:
                    // migrationBuilder.Sql("CREATE SPATIAL INDEX SPATIAL_HydrantMarks_Coordinate ON HydrantMarks(Coordinate);");

                    // 2. The "Handshake" with Refinery Identity
                    // We set IsRequired(false) to allow for external/shelter ingestion
                    entity.HasOne<User>()
                        .WithMany()
                        .HasForeignKey(e => e.ReporterUserId) // Fixed the 'w' typo here
                        .IsRequired(false)
                        .OnDelete(DeleteBehavior.Cascade);

                    // 3. The link to the Paws Dossier
                    entity.HasOne(e => e.Pet)
                        .WithMany()
                        .HasForeignKey(e => e.PetProfileId)
                        .IsRequired(false)
                        .OnDelete(DeleteBehavior.ClientCascade);

                });
            }
        }
    }
}