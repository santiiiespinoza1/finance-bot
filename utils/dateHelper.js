const moment = require('moment');

const isSameDay = (dateStr, target) => {
    return moment(dateStr, 'DD/MM/YYYY').isSame(target, 'day');
};

const isSameWeek = (dateStr, target) => {
    return moment(dateStr, 'DD/MM/YYYY').isSame(target, 'week');
};

const isSameMonth = (dateStr, target) => {
    return moment(dateStr, 'DD/MM/YYYY').isSame(target, 'month');
};

module.exports = { isSameDay, isSameWeek, isSameMonth };
