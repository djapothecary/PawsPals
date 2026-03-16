using Refinery.Core.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Refinery.Core.Configurations;
using Refinery.Core.Enums;
using System.Runtime.CompilerServices;
using System.Reflection.Metadata;

namespace PawsPals.Infrastructure.Data
{
    public class PawsPalsDbContext : RefineryDbContext
    {
        public DbSet<PetProfile> PetProfiles { get; set; }
        public DbSet<HydrantMark> HydrantMarks { get; set; }
        public DbSet<PawsLocation> PawsLocations { get; set; }
        public DbSet<LostAndFoundReport> LostAndFoundReports { get; set; }

        private readonly DatabaseSettings? _dbSettings;

        //  1.  Primary Constructor for Runtime (Dependency Injection)
        public PawsPalsDbContext(
            DbContextOptions<PawsPalsDbContext> options,
            MethodImplOptions<DatabaseSettings> settings
        ) : base(options)
        {
            _dbSettings = settings;
        }

        //  2.  Secondary Constructor for Design-Time(Migrations)
        //  EF Core Migrations tool often needs this to spin up the context
        //  without having the full IOptions container available.
        public PawsPalsDbContext(DbContexOptions<PawsPalsDbContext> options) : base(options)
        { }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            //  1.  Let the Refinery define it's core rules first
            base.OnModelCreating(builder);

            if (Database.ProviderName != "Microsoft.EntityFrameworkCore.InMemory")
            {
                //  Add the 'Paws' flavor
                builder.Entity<PetProfiles>(entity =>
                {
                    entity.HasKey(p => p.Id);
                    //  1.  Many relationship (One human, many pets)
                    entity.HasOne<RefineryUser>()
                        .WithMany()
                        .HasForeignKey(p => p.RefineryUserId)
                        .OnDelete(DeleteBehavior.Cascade);
                });

                builder.Entity<HydrantMarks>(entity =>
                {
                    entity.Property(entity => entity.Coordinate).HasColumnType("geography");
                    endity.HasIndex(entity => entity.Coordinates).IsSpatial();
                });

                //  TPT (Table-Per-Type) Inheritance For PawsLocation
                builder.Entity<PawsLocations>().ToTable("PawsLocations");

                builder.Entity<LostAndFoundReports>(entity =>
                {
                    entity.HasKey(e => e.Id);

                    // 1. Spatial Telemetry (Remains the same)
                    entity.Property(e => e.LastSeenLocation).HasColumnType("geography");
                    entity.HasIndex(e => e.LastSeenLocation).IsSpatial();

                    entity.Property(e => e.RecoveryLocation).HasColumnType("geography");
                    entity.HasIndex(e => e.RecoveryLocation).IsSpatial();

                    // 2. The "Handshake" with Refinery Identity
                    // We set IsRequired(false) to allow for external/shelter ingestion
                    entity.HasOne<RefineryUser>()
                        .WithMany()
                        .HasForeignKey(e => e.ReporterUserId) // Fixed the 'w' typo here
                        .IsRequired(false)
                        .OnDelete(DeleteBehavior.SetNull);

                    // 3. The link to the Paws Dossier
                    entity.HasOne(e => e.Pet)
                        .WithMany()
                        .HasForeignKey(e => e.PetProfileId)
                        .IsRequired(false)
                        .OnDelete(DeleteBehavior.SetNull);

                });
            }
        }
    }
}