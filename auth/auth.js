export const users = [
    { username: "armin", password: "1234", role: "admin" },
    { username: "usuario", password: "5678", role: "user" },
];

export function requireAuth(req, res, next) {
    if (req.session && req.session.user) return next();
    return res.redirect("/");
}

export function requireRole(role) {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            return res.redirect("/");
        }
        const userRole = req.session.user.role;
        if (userRole === role || userRole === "admin") return next();
        return res.redirect("/");
    };
}

export function requireAdmin(req, res, next) {
    if (!req.session || !req.session.user || req.session.user.role !== "admin") {
        return res.redirect("/");
    }
    return next();
}

// Middleware para usuarios normales (que NO sean admin)
export function requireUser(req, res, next) {
    if (!req.session || !req.session.user || req.session.user.role !== "user") {
        return res.redirect("/");
    }
    return next();
}
