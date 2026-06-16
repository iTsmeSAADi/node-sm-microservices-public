const SearchModel = require("../models/Search");
const logger = require("../utils/logger");

const postSearchHandler = async (event) => {
  try {
    const { postId, userId, content, createdAt } = JSON.parse(event);
    const newSearch = new SearchModel({
      postId,
      userId,
      content,
      createdAt,
    });
    await newSearch.save();
    logger.info(`New post search created ${newSearch}`);
  } catch (error) {
    logger.error(`Error handling post search ${error}`);
    process.exit(1);
  }
};

const deleteSearchHandler = async (event) => {
  try {
    const { postId } = JSON.parse(event);
    const deletedSearchPostEntry = await SearchModel.findOneAndDelete({
      postId,
    });
    logger.info(
      `Search Entry deleted for postId: ${deletedSearchPostEntry.postId}`,
    );
  } catch (error) {
    logger.error(`Error deleting search post entry ${error}`);
    process.exit(1);
  }
};

module.exports = {
  postSearchHandler,
  deleteSearchHandler,
};
