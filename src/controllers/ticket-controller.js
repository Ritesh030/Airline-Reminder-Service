const { StatusCodes } = require('http-status-codes');
const TicketService = require('../services/email-service');
const { sendSuccessResponse, sendErrorResponse } = require('../utils');
const { buildAppError } = require('../utils/errorHandler');

const create = async (req, res) => {
    try {
        const response = await TicketService.createNotification(req.body);
        return sendSuccessResponse(res, StatusCodes.CREATED, 'Successfully registered an email reminder', response, []);
    } catch (error) {
        const appError = buildAppError(error, { serviceName: 'TicketController', controllerName: 'create' });
        return sendErrorResponse(res, appError);
    }
}

module.exports = {
    create
}