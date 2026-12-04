export async function up({ context: queryInterface }) {
    await queryInterface.sequelize.transaction(async (transaction) => {
        await queryInterface.renameColumn(
            "products",
            "images",
            "upload",
            { transaction }
        );
    });
}

export async function down({ context: queryInterface }) {
    await queryInterface.sequelize.transaction(async (transaction) => {
        await queryInterface.renameColumn(
            "products",
            "upload",
            "images",
            { transaction }
        );
    });
}
