using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GamePlatform.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddRankedSystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MMR",
                table: "Users",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "RankTier",
                table: "Users",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MMR",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "RankTier",
                table: "Users");
        }
    }
}
