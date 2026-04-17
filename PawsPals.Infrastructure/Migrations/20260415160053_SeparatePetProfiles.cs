using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PawsPals.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SeparatePetProfiles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Name",
                table: "PetProfiles",
                newName: "PetName");

            migrationBuilder.RenameColumn(
                name: "Bio",
                table: "PetProfiles",
                newName: "PetBio");

            migrationBuilder.AddColumn<string>(
                name: "AnimalType",
                table: "PetProfiles",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "OwnerUserName",
                table: "PetProfiles",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "SafetyStatus",
                table: "PetProfilePicture",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AnimalType",
                table: "PetProfiles");

            migrationBuilder.DropColumn(
                name: "OwnerUserName",
                table: "PetProfiles");

            migrationBuilder.DropColumn(
                name: "SafetyStatus",
                table: "PetProfilePicture");

            migrationBuilder.RenameColumn(
                name: "PetName",
                table: "PetProfiles",
                newName: "Name");

            migrationBuilder.RenameColumn(
                name: "PetBio",
                table: "PetProfiles",
                newName: "Bio");
        }
    }
}
