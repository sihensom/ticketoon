const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllFilms = async (filters) => {
    const { is_active, search } = filters;
    const where = {};

    if (is_active !== undefined) {
        where.is_active = is_active === 'true';
    }

    if (search) {
        where.title = { contains: search };
    }

    return await prisma.film.findMany({
        where,
        orderBy: { created_at: 'desc' },
    });
};

const getFilmById = async (id) => {
    const film = await prisma.film.findUnique({
        where: { id: parseInt(id) },
        include: { showtimes: true },
    });
    if (!film) throw { statusCode: 404, message: 'Film not found' };
    return film;
};

const createFilm = async (data) => {
    return await prisma.film.create({ data });
};

const updateFilm = async (id, data) => {
    // Check if exists
    await getFilmById(id);
    return await prisma.film.update({
        where: { id: parseInt(id) },
        data,
    });
};

const deleteFilm = async (id) => {
    await getFilmById(id);
    return await prisma.film.delete({ where: { id: parseInt(id) } });
};

module.exports = { getAllFilms, getFilmById, createFilm, updateFilm, deleteFilm };
