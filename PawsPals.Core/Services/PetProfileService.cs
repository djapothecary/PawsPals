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

        public async Task<PetProfileDto?> GetPetProfileByRefineryUserId(string refineryUserId, string ownerUserName)
        {
            var petProfile = await _repo.GetPetProfileByRefineryUserIdAsync(refineryUserId);

            if (petProfile == null)
                return new PetProfileDto { IsNew = true };

            return new PetProfileDto
            {
                IsNew = false,
                OwnerUserName = ownerUserName,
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

        public async Task<bool> UpdatePetProfileAsync(string refineryUserId, string ownerUserName, UserProfileUpdateRequest profileUpdateRequest)
        {
            var petProfile = await _repo.GetPetProfileByRefineryUserIdAsync(refineryUserId)
                ?? new PetProfile { RefineryUserId = refineryUserId };

            petProfile.PetName = profileUpdateRequest.PetName;
            petProfile.OwnerUserName = ownerUserName;
            petProfile.AnimalType = profileUpdateRequest.AnimalType;
            petProfile.Breed = profileUpdateRequest.Breed;
            petProfile.Age = int.TryParse(profileUpdateRequest.Age, out var age) ? age : 0;
            petProfile.PetBio = profileUpdateRequest.PetBio;

            if (!string.IsNullOrEmpty(profileUpdateRequest.PetProfileImageBase64) && profileUpdateRequest.PetProfileImageBase64.Contains(","))
            {
                var parts = profileUpdateRequest.PetProfileImageBase64.Split(',');
                byte[] bytes = Convert.FromBase64String(parts[1]);
                var mimeType = ImageValidationUtility.GetVerifiedMimeType(bytes);

                //  1.  Ask the AI for an analysis (We wait for it to finish)
                var analysis = await _safeContentService.ProcessImageAsync(refineryUserId, bytes, mimeType!);

                //  2.  Map the entity
                var picture = petProfile.Pictures.FirstOrDefault();
                if (picture == null)
                {
                    picture = new PetProfilePicture { PetProfileId = petProfile.Id };
                    petProfile.Pictures.Add(picture);
                }

                picture.Approved = analysis.IsSafe;
                picture.SafetyStatus = analysis.IsSafe ? SafeContentStatus.Safe : SafeContentStatus.Flagged;
                picture.Description = analysis.Description;
                picture.ImageMimeType = mimeType;

                if (analysis.IsSafe)
                {
                    picture.PictureBytes = bytes;
                }
            }

            await _repo.SaveChangesAsync();
            return true;
        }
    }
}