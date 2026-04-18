using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PawsPals.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SimplifiedPetProfilePictures : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PetProfilePictures_UserProfiles_UserProfileId",
                table: "PetProfilePictures");

            migrationBuilder.DropIndex(
                name: "IX_PetProfilePictures_UserProfileId",
                table: "PetProfilePictures");

            migrationBuilder.DropColumn(
                name: "UserProfileId",
                table: "PetProfilePictures");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "UserProfileId",
                table: "PetProfilePictures",
                type: "nvarchar(128)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_PetProfilePictures_UserProfileId",
                table: "PetProfilePictures",
                column: "UserProfileId");

            migrationBuilder.AddForeignKey(
                name: "FK_PetProfilePictures_UserProfiles_UserProfileId",
                table: "PetProfilePictures",
                column: "UserProfileId",
                principalTable: "UserProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
