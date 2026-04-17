using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PawsPals.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPetProfilePictures : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PetProfilePicture_PetProfiles_PetProfileId",
                table: "PetProfilePicture");

            migrationBuilder.DropForeignKey(
                name: "FK_PetProfilePicture_UserProfiles_UserProfileId",
                table: "PetProfilePicture");

            migrationBuilder.DropPrimaryKey(
                name: "PK_PetProfilePicture",
                table: "PetProfilePicture");

            migrationBuilder.RenameTable(
                name: "PetProfilePicture",
                newName: "PetProfilePictures");

            migrationBuilder.RenameIndex(
                name: "IX_PetProfilePicture_UserProfileId",
                table: "PetProfilePictures",
                newName: "IX_PetProfilePictures_UserProfileId");

            migrationBuilder.RenameIndex(
                name: "IX_PetProfilePicture_PetProfileId",
                table: "PetProfilePictures",
                newName: "IX_PetProfilePictures_PetProfileId");

            migrationBuilder.AlterColumn<string>(
                name: "SafetyStatus",
                table: "PetProfilePictures",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddPrimaryKey(
                name: "PK_PetProfilePictures",
                table: "PetProfilePictures",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PetProfilePictures_PetProfiles_PetProfileId",
                table: "PetProfilePictures",
                column: "PetProfileId",
                principalTable: "PetProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_PetProfilePictures_UserProfiles_UserProfileId",
                table: "PetProfilePictures",
                column: "UserProfileId",
                principalTable: "UserProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PetProfilePictures_PetProfiles_PetProfileId",
                table: "PetProfilePictures");

            migrationBuilder.DropForeignKey(
                name: "FK_PetProfilePictures_UserProfiles_UserProfileId",
                table: "PetProfilePictures");

            migrationBuilder.DropPrimaryKey(
                name: "PK_PetProfilePictures",
                table: "PetProfilePictures");

            migrationBuilder.RenameTable(
                name: "PetProfilePictures",
                newName: "PetProfilePicture");

            migrationBuilder.RenameIndex(
                name: "IX_PetProfilePictures_UserProfileId",
                table: "PetProfilePicture",
                newName: "IX_PetProfilePicture_UserProfileId");

            migrationBuilder.RenameIndex(
                name: "IX_PetProfilePictures_PetProfileId",
                table: "PetProfilePicture",
                newName: "IX_PetProfilePicture_PetProfileId");

            migrationBuilder.AlterColumn<int>(
                name: "SafetyStatus",
                table: "PetProfilePicture",
                type: "int",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AddPrimaryKey(
                name: "PK_PetProfilePicture",
                table: "PetProfilePicture",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PetProfilePicture_PetProfiles_PetProfileId",
                table: "PetProfilePicture",
                column: "PetProfileId",
                principalTable: "PetProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_PetProfilePicture_UserProfiles_UserProfileId",
                table: "PetProfilePicture",
                column: "UserProfileId",
                principalTable: "UserProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
