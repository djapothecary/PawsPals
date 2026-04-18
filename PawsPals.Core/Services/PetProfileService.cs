using System.Numerics;
using AngleSharp.Io;
using Microsoft.Extensions.Logging;
using PawsPals.Core.DTOs;
using PawsPals.Core.Entities;
using PawsPals.Core.Interfaces;
using Refinery.Core.DTOs;
using Refinery.Core.Entities;
using Refinery.Core.Enums;
using Refinery.Core.Interfaces;
using Refinery.Core.Records;
using Refinery.Core.Utilities;

namespace PawsPals.Core.Services
{
    public class PetProfileService : IPetProfileService
    {
        private readonly IPetProfileRepository _repo;
        private readonly ISafeContentService _safeContentService;
        private readonly ILogger<PetProfileService> _logger;

        public PetProfileService(
            IPetProfileRepository repo,
            ISafeContentService safeContentService,
            ILogger<PetProfileService> logger
        )
        {
            _repo = repo;
            _safeContentService = safeContentService;
            _logger = logger;
        }

        public async Task<PetProfileDto?> GetPetProfileByRefineryUserId(string refineryUserId)
        {
            var petProfile = await _repo.GetPetProfileByRefineryUserIdAsync(refineryUserId);

            if (petProfile == null)
                return new PetProfileDto { IsNew = true };

            return new PetProfileDto
            {
                IsNew = false,
                OwnerUserName = petProfile.OwnerUserName,
                PetName = petProfile.PetName,
                AnimalType = petProfile.AnimalType,
                Breed = petProfile.Breed,
                Age = petProfile.Age.ToString(),
                PetBio = petProfile.PetBio,
                SafetyStatus = petProfile.Pictures.FirstOrDefault()?.SafetyStatus.ToString() ?? SafeContentStatus.Pending.ToString(),
                PetProfileImageBase64 = (petProfile.Pictures.FirstOrDefault()?.PictureBytes != null)
                    ? $"data:{petProfile.Pictures.First().ImageMimeType};base64,{Convert.ToBase64String(petProfile.Pictures.First().PictureBytes!)}"
                    : string.Empty
            };
        }

        public async Task<bool> UpdatePetProfileAsync(string refineryUserId, PetProfileUpdateRequest petUpdateRequest)
        {
            // 1. Fetch or instantiate
            var petProfile = await _repo.GetPetProfileByRefineryUserIdAsync(refineryUserId);
            if (petProfile == null)
            {
                petProfile = new PetProfile { RefineryUserId = refineryUserId };
            }

            // 2. Map standard properties
            petProfile.PetName = petUpdateRequest.PetName;
            //  TODO:   Refactor:   NEED TO GET USERNAME/OWNERNAME
            //petProfile.OwnerUserName = ownerUserName;
            petProfile.AnimalType = petUpdateRequest.AnimalType;
            petProfile.Breed = petUpdateRequest.Breed;
            petProfile.Age = int.TryParse(petUpdateRequest.Age, out var age) ? age : 0;
            petProfile.PetBio = petUpdateRequest.PetBio;

            // 3. Process Image synchronously so we can save the result
            if (!string.IsNullOrEmpty(petUpdateRequest.PetProfileImageBase64) && petUpdateRequest.PetProfileImageBase64.Contains(","))
            {
                var parts = petUpdateRequest.PetProfileImageBase64.Split(',');
                byte[] bytes = Convert.FromBase64String(parts[1]);
                var mimeType = ImageValidationUtility.GetVerifiedMimeType(bytes);

                // AWAIT the new bouncer service!
                var analysis = await _safeContentService.ProcessImageAsync(refineryUserId, bytes, mimeType!);

                // Create the picture entity
                var petPicture = new PetProfilePicture
                {
                    PetProfileId = petProfile.Id,
                    Approved = analysis.IsSafe,
                    SafetyStatus = analysis.IsSafe ? SafeContentStatus.Safe : SafeContentStatus.Flagged,
                    Description = analysis.Description,
                    PictureBytes = analysis.IsSafe ? bytes : null,
                    ImageMimeType = analysis.IsSafe ? mimeType : null,
                    ImageUrl = analysis.IsSafe ? "" : "/images/default-pet.png"
                };

                // Clear old pictures and add the new one
                petProfile.Pictures.Clear();
                petProfile.Pictures.Add(petPicture);
            }

            // 4. Commit the transaction
            await _repo.UpdatePetProfileAsync(petProfile);
            await _repo.SaveChangesAsync();
            return true;
        }

        public async Task<PetProfileDto?> GetPetProfileByRefineryUserName(string ownerUserName)
        {
            // TODO: Implement repository lookup by username
            throw new NotImplementedException();
        }
    }
}