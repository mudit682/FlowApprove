/**
 * Enforces strict organization scoping for database queries.
 * 
 * Usage:
 * const context = withOrgContext(req);
 * Model.find({ ...context, otherCriteria: ... });
 * 
 * @param {Object} req - Express request object
 * @returns {Object} Query context object containing organizationId
 * @throws {Error} If organization context is missing
 */
export const withOrgContext = (req) => {
    if (!req.user || !req.user.organizationId) {
        // This should theoretically be caught by auth middleware, but we double-check here
        // to prevent ANY accidental cross-tenant data leakage.
        console.error('CRITICAL SECURITY ERROR: Attempted DB access without organization context');
        throw new Error('Security violation: Organization context missing');
    }

    return {
        organizationId: req.user.organizationId
    };
};
