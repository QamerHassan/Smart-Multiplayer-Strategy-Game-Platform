using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GamePlatform.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddAllianceSystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "AllianceId",
                table: "Users",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AllianceRole",
                table: "Users",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "Alliances",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Tag = table.Column<string>(type: "character varying(5)", maxLength: 5, nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    EmblemUrl = table.Column<string>(type: "text", nullable: false),
                    LeaderId = table.Column<Guid>(type: "uuid", nullable: false),
                    TotalMMR = table.Column<int>(type: "integer", nullable: false),
                    Level = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Alliances", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Users_AllianceId",
                table: "Users",
                column: "AllianceId");

            migrationBuilder.AddForeignKey(
                name: "FK_Users_Alliances_AllianceId",
                table: "Users",
                column: "AllianceId",
                principalTable: "Alliances",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Users_Alliances_AllianceId",
                table: "Users");

            migrationBuilder.DropTable(
                name: "Alliances");

            migrationBuilder.DropIndex(
                name: "IX_Users_AllianceId",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "AllianceId",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "AllianceRole",
                table: "Users");
        }
    }
}
