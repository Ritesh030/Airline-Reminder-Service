const { NotificationTicket } = require('../models/index');
const { buildAppError } = require('../utils/errorHandler');
const { Op } = require("sequelize");

class TicketRepository {

    async getAll() {
        try {
            const tickets = await NotificationTicket.findAll();
            return tickets;
        } catch (error) {
            throw buildAppError(error, { serviceName: 'TicketRepository', controllerName: 'getAll' });
        }
    }

    async create(data) {
        try {
            const ticket = await NotificationTicket.create(data);
            return ticket;
        } catch (error) {
            throw buildAppError(error, { serviceName: 'TicketRepository', controllerName: 'create' });
        }
    }

    async get(filter) {
        try {
            const tickets = await NotificationTicket.findAll({
                where: {
                    status: filter.status,
                    notificationTime: {
                        [Op.lte]: new Date()
                    }
                }
            });
            return tickets;
        } catch (error) {
            throw buildAppError(error, { serviceName: 'TicketRepository', controllerName: 'get' });
        }
    }

    async update(ticketId, data) {
        try {
            const ticket = await NotificationTicket.findByPk(ticketId);
            if (data.status)
                ticket.status = data.status;
            await ticket.save();
            return ticket;
        } catch (error) {
            throw buildAppError(error, { serviceName: 'TicketRepository', controllerName: 'update' });
        }
    }
}

module.exports = TicketRepository;