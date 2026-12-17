import { DataTypes } from "sequelize";

export async function up({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      "ai_conversations",
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        guest_session_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: { model: "guest_sessions", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      },
      { transaction }
    );

    await queryInterface.sequelize.query(
      `ALTER TABLE "ai_conversations"
       ADD CONSTRAINT "ai_conversations_exactly_one_owner_check"
       CHECK ((user_id IS NOT NULL) <> (guest_session_id IS NOT NULL))`,
      { transaction }
    );

    await queryInterface.addIndex(
      "ai_conversations",
      ["user_id", "updated_at"],
      { name: "ai_conversations_user_updated_idx", transaction }
    );
    await queryInterface.addIndex(
      "ai_conversations",
      ["guest_session_id", "updated_at"],
      { name: "ai_conversations_guest_updated_idx", transaction }
    );

    await queryInterface.createTable(
      "ai_messages",
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        conversation_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: { model: "ai_conversations", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        role: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        content: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      },
      { transaction }
    );

    await queryInterface.sequelize.query(
      `ALTER TABLE "ai_messages"
       ADD CONSTRAINT "ai_messages_role_check"
       CHECK (role IN ('user', 'assistant'))`,
      { transaction }
    );

    await queryInterface.addIndex(
      "ai_messages",
      ["conversation_id", "created_at"],
      { name: "ai_messages_conversation_created_idx", transaction }
    );
  });
}

export async function down({ context: queryInterface }) {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable("ai_messages", { transaction });
    await queryInterface.dropTable("ai_conversations", { transaction });
  });
}
