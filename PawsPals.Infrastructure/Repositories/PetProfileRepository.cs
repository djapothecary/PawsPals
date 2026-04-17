using Microsoft.EntityFrameworkCore;
using PawsPals.Core.Entities;
using PawsPals.Core.Interfaces;
using PawsPals.Infrastructure.Data;

namespace PawsPals.Infrastructure.Repositories;

public class PetProfileRepository : IPetProfileRepository
{
    private readonly PawsPalsDbContext _context;

    public PetProfileRepository(PawsPalsDbContext context)
    {
        _context = context;
    }

    // Implement the required methods from IPetProfileRepository here

    /// <summary>
    /// Get a pet profile by ID.
    /// </summary>
    /// <param name="refineryUserId">The ID of the pet.</param>
    /// <returns>The pet profile or null if not found.</returns>
    public async Task<PetProfile?> GetPetProfileByRefineryUserIdAsync(string refineryUserId)
    {
        return await _context.PetProfiles
                .Include(p => p.Pictures)
                .FirstOrDefaultAsync(p => p.RefineryUserId == refineryUserId);
    }

    /// <summary>
    /// Update an existing pet profile.
    /// </summary>
    /// <param name="petProfile">The updated pet profile.</param>
    public async Task UpdatePetProfileAysnc(PetProfile petProfile)
    {
        //  if the PetProfile isn't being tracked, add it
        if (_context.Entry(petProfile).State == EntityState.Detached)
        {
            _context.PetProfiles.Add(petProfile);
        }
        else
        {
            _context.PetProfiles.Update(petProfile);
        }
    }

    public async Task SaveChangesAsync() =>
        await _context.SaveChangesAsync();
}