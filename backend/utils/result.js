function createResult(error, data) {
    if (error) {
        // Convert error to string if it's an object
        let errorMsg = error;
        if (typeof error === 'object' && error !== null) {
            errorMsg = error.message || error.sqlMessage || JSON.stringify(error);
        }
        return {
            status: "error",
            error: String(errorMsg)
        };
    } else {
        return {
            status: "success",
            data: data
        };
    }
}


module.exports = {
    createResult
}