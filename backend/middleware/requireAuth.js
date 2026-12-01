/**
 * Descripion: 
 *            Custom middleware to verify that the cs is logged in
 */

const requireAuth = (req, res, next) => {
    //below: verify that the cx has an active lgin session
    if (!req.session?.userId) {
        return res.status(401).json({
            success: false, 
            message: "User is not logged in"
        });
    }
    //below: allow the request to proceed to the next handler
    next();
};

//below: middlware now accessible from other files
module.exports = requireAuth;