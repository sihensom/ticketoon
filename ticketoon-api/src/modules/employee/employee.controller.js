const employeeService = require('./employee.service');

const getAll = async (req, res, next) => {
    try {
        const data = await employeeService.getAllEmployees();
        res.json({ success: true, data });
    } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
    try {
        const data = await employeeService.getEmployeeById(req.params.id);
        res.json({ success: true, data });
    } catch (err) { next(err); }
};

const create = async (req, res, next) => {
    try {
        const data = await employeeService.createEmployee(req.body);
        res.status(201).json({ success: true, data });
    } catch (err) { next(err); }
};

const update = async (req, res, next) => {
    try {
        const data = await employeeService.updateEmployee(req.params.id, req.body);
        res.json({ success: true, data });
    } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
    try {
        await employeeService.deleteEmployee(req.params.id);
        res.json({ success: true, message: 'Employee deleted' });
    } catch (err) { next(err); }
};

const getStats = async (req, res, next) => {
    try {
        const data = await employeeService.getEmployeeStats();
        res.json({ success: true, data });
    } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove, getStats };
