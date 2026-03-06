const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Clear existing data
    await prisma.orderFood.deleteMany();
    await prisma.orderSeat.deleteMany();
    await prisma.order.deleteMany();
    await prisma.seat.deleteMany();
    await prisma.showtime.deleteMany();
    await prisma.food.deleteMany();
    await prisma.film.deleteMany();
    await prisma.studio.deleteMany();
    await prisma.user.deleteMany();

    // Users
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
        data: {
            name: 'Admin Cinema',
            email: 'admin@cinema.com',
            password: hashedPassword,
            role: 'admin',
        },
    });

    const kasir1 = await prisma.user.create({
        data: {
            name: 'Kasir 1',
            email: 'kasir1@cinema.com',
            password: await bcrypt.hash('kasir123', 10),
            role: 'kasir',
        },
    });

    const kasir2 = await prisma.user.create({
        data: {
            name: 'Kasir 2',
            email: 'kasir2@cinema.com',
            password: await bcrypt.hash('kasir123', 10),
            role: 'kasir',
        },
    });

    console.log('✅ Users created');

    // Studios
    const studio1 = await prisma.studio.create({
        data: {
            name: 'Studio 1',
            total_rows: 13,
            seats_per_row: 12,
            total_seats: 156,
        },
    });

    const studio2 = await prisma.studio.create({
        data: {
            name: 'Studio 2',
            total_rows: 10,
            seats_per_row: 10,
            total_seats: 100,
        },
    });

    console.log('✅ Studios created');

    // Seats for Studio 1 (A-N, skip I, 1-12)
    const rowLabels1 = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N'];
    const seatData1 = [];
    for (const row of rowLabels1) {
        for (let num = 1; num <= 12; num++) {
            seatData1.push({
                studio_id: studio1.id,
                row_label: row,
                seat_number: num,
            });
        }
    }
    await prisma.seat.createMany({ data: seatData1 });

    // Seats for Studio 2 (A-J, 1-10)
    const rowLabels2 = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const seatData2 = [];
    for (const row of rowLabels2) {
        for (let num = 1; num <= 10; num++) {
            seatData2.push({
                studio_id: studio2.id,
                row_label: row,
                seat_number: num,
            });
        }
    }
    await prisma.seat.createMany({ data: seatData2 });

    console.log('✅ Seats created (Studio 1: 156, Studio 2: 100)');

    // Films
    const film1 = await prisma.film.create({
        data: {
            title: 'AVATAR: THE WAY OF WATER',
            synopsis: 'Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns to finish what was previously started, Jake must work with Neytiri and the army of the Na\'vi race to protect their home.',
            genre: 'Action, Adventure, Sci-Fi',
            poster_url: 'https://image.tmdb.org/t/p/w500/t6HIqrHezINNdIEueyD9VFwkKZa.jpg',
            duration: 192,
            rating: 'SU',
            is_active: true,
        },
    });

    const film2 = await prisma.film.create({
        data: {
            title: 'SPIDER-MAN: ACROSS THE SPIDER-VERSE',
            synopsis: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
            genre: 'Animation, Action, Adventure',
            poster_url: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
            duration: 140,
            rating: 'SU',
            is_active: true,
        },
    });

    const film3 = await prisma.film.create({
        data: {
            title: 'DUNE: PART TWO',
            synopsis: 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
            genre: 'Action, Adventure, Drama',
            poster_url: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2JGjjcNsV.jpg',
            duration: 166,
            rating: 'R13',
            is_active: true,
        },
    });

    console.log('✅ Films created');

    // Showtimes
    const today = new Date();
    const dates = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
    }

    const times = ['10:00', '13:00', '16:00', '19:00', '21:30'];

    for (const dateStr of dates) {
        // Film 1 - Studio 1
        await prisma.showtime.create({
            data: {
                film_id: film1.id,
                studio_id: studio1.id,
                show_date: new Date(dateStr),
                show_time: new Date(`1970-01-01T${times[3]}:00Z`),
                price: 75000,
            },
        });
        await prisma.showtime.create({
            data: {
                film_id: film1.id,
                studio_id: studio1.id,
                show_date: new Date(dateStr),
                show_time: new Date(`1970-01-01T${times[4]}:00Z`),
                price: 75000,
            },
        });

        // Film 2 - Studio 1
        await prisma.showtime.create({
            data: {
                film_id: film2.id,
                studio_id: studio1.id,
                show_date: new Date(dateStr),
                show_time: new Date(`1970-01-01T${times[0]}:00Z`),
                price: 50000,
            },
        });
        await prisma.showtime.create({
            data: {
                film_id: film2.id,
                studio_id: studio1.id,
                show_date: new Date(dateStr),
                show_time: new Date(`1970-01-01T${times[1]}:00Z`),
                price: 50000,
            },
        });

        // Film 3 - Studio 2
        await prisma.showtime.create({
            data: {
                film_id: film3.id,
                studio_id: studio2.id,
                show_date: new Date(dateStr),
                show_time: new Date(`1970-01-01T${times[2]}:00Z`),
                price: 60000,
            },
        });
        await prisma.showtime.create({
            data: {
                film_id: film3.id,
                studio_id: studio2.id,
                show_date: new Date(dateStr),
                show_time: new Date(`1970-01-01T${times[3]}:00Z`),
                price: 65000,
            },
        });
    }

    console.log('✅ Showtimes created (7 days, multiple sessions)');

    // Foods
    await prisma.food.createMany({
        data: [
            { name: 'Popcorn Small', price: 20000, stock: 100, type: 'food', image_url: 'https://images.unsplash.com/photo-1585647347496-eacaba64a4b4?auto=format&fit=crop&q=80&w=400' },
            { name: 'Popcorn Large', price: 35000, stock: 80, type: 'food', image_url: 'https://images.unsplash.com/photo-1585647347384-2593bc35786b?auto=format&fit=crop&q=80&w=400' },
            { name: 'Popcorn Caramel', price: 40000, stock: 60, type: 'food', image_url: 'https://images.unsplash.com/photo-1585647347496-eacaba64a4b4?auto=format&fit=crop&q=80&w=400' },
            { name: 'Nachos', price: 30000, stock: 50, type: 'food', image_url: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&q=80&w=400' },
            { name: 'Hot Dog', price: 25000, stock: 40, type: 'food', image_url: 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&q=80&w=400' },
            { name: 'Coca Cola', price: 15000, stock: 150, type: 'drink', image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400' },
            { name: 'Sprite', price: 15000, stock: 120, type: 'drink', image_url: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?auto=format&fit=crop&q=80&w=400' },
            { name: 'Fanta', price: 15000, stock: 100, type: 'drink', image_url: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&q=80&w=400' },
            { name: 'Mineral Water', price: 10000, stock: 200, type: 'drink', image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&q=80&w=400' },
            { name: 'Iced Tea', price: 12000, stock: 100, type: 'drink', image_url: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&q=80&w=400' },
            { name: 'Combo 1 (Popcorn S + Coca Cola)', price: 30000, stock: 50, type: 'combo', image_url: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80&w=400' },
            { name: 'Combo 2 (Popcorn L + 2 Coca Cola)', price: 55000, stock: 40, type: 'combo', image_url: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&q=80&w=400' },
        ],
    });

    console.log('✅ Foods created');
    console.log('\n🎬 Seeding completed!');
    console.log('─────────────────────────────────');
    console.log('Admin: admin@cinema.com / admin123');
    console.log('Kasir: kasir1@cinema.com / kasir123');
    console.log('Kasir: kasir2@cinema.com / kasir123');
    console.log('─────────────────────────────────');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
