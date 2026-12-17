import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Conversation = sequelize.define(
  "Conversation",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    guestSessionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    tableName: "ai_conversations",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ["userId", "updatedAt"], name: "ai_conversations_user_updated_idx" },
      {
        fields: ["guestSessionId", "updatedAt"],
        name: "ai_conversations_guest_updated_idx",
      },
    ],
  }
);
