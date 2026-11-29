const User = require("../models/user");

module.exports.signup = async (req, res, next) => {
  try {
    let { email, username, password } = req.body;
    const newUser = await User({ email, username });
    const registeredUser = await User.register(newUser, password);

    req.logIn(registeredUser, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", " welcome to wanderlust");
      res.redirect("/listings");
    });
  } catch (e) {
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};

module.exports.renderLoginform = (req, res) => {
  const returnTo = req.query.returnTo;
  if (
    typeof returnTo === "string" &&
    /^\/listings\/[a-f\d]{24}$/i.test(returnTo)
  ) {
    req.session.redirectUrl = returnTo;
  }

  res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
  req.flash("success", "Welcome ! to wanderlust you are logged in");
  const redirectUrl = res.locals.redirectUrl || "/listings";
  delete req.session.redirectUrl;
  res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "user logged out");
    res.redirect("/listings");
  });
};
