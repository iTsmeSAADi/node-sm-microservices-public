const SearchModel = require("../models/Search");
const logger = require("../utils/logger");

const searchPostController = async (req, res) => {
  logger.info(`SearchPost route hit`);
  try {
    const { query } = req.query;
    const results = await SearchModel.find(
      {
        // check the indexed field in SearchModel with the query sidebyside
        $text: { $search: query },
      },

      {
        // also return the relevance/bestmatch score
        score: { $meta: "textScore" },
      },
    )
      .sort({ score: { $meta: "textScore" } }) // sort by best score at the top
      .limit(10);
      const cacheKey = `searchposts:`
    res.json(results);
  } catch (error) {
    logger.error(`Error occured while searching for post(s) ${error}`);
    res.status(500).json({
      success: false,
      message: `internal server error`,
    });
  }
};

module.exports = {
  searchPostController,
};
