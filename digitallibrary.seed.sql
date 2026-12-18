-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Seed bersih untuk instalasi baru (tanpa akun/transaksi contoh)
-- Server version: 10.11.16-MariaDB
-- PHP Version: 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `digitallibrary`
--

-- --------------------------------------------------------

--
-- Table structure for table `buku`
--

CREATE TABLE `buku` (
  `BukuID` int(11) NOT NULL,
  `Judul` varchar(255) NOT NULL,
  `Penulis` varchar(255) NOT NULL,
  `Penerbit` varchar(255) NOT NULL,
  `TahunTerbit` int(11) NOT NULL,
  `CoverURL` varchar(500) DEFAULT NULL,
  `Stok` int(11) NOT NULL DEFAULT 1,
  `Sinopsis` text DEFAULT NULL,
  `FileDigital` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `buku`
--

INSERT INTO `buku` (`BukuID`, `Judul`, `Penulis`, `Penerbit`, `TahunTerbit`, `CoverURL`, `Stok`, `Sinopsis`, `FileDigital`) VALUES
(18, 'Cerdas Cergas Berbahasa dan Bersastra Indonesia', 'Bambang Trimansyah', 'Pusat Kurikulum dan Perbukuan , Kementrian Pendidikan , Kebudayaan , Riset , dan Teknologi', 2022, 'assets/covers/cover_20261214_013551_7f74636b.jpeg', 50, 'Buku teks Bahasa Indonesia untuk siswa SMA/SMK kelas X berbasis Kurikulum Merdeka. Membahas teks argumentasi, eksposisi, anekdot, hikayat, puisi, serta keterampilan menulis dan menyajikan gagasan secara kritis dan kreatif.', 'https://buku.kemdikbud.go.id/katalog/Bahasa-Indonesia-Kelas-X'),
(21, 'Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 'assets/covers/laskar-pelangi.jpg', 6, 'Kisah sepuluh anak Belitung yang bersekolah di SD Muhammadiyah dengan segala keterbatasan. Ikal, Lintang, dan kawan-kawan menemukan semangat belajar dan persahabatan bersama Bu Mus, meski tantangan ekonomi dan sosial terus menguji cita-cita mereka.', 'https://id.wikipedia.org/wiki/Laskar_Pelangi'),
(22, 'Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, 'assets/covers/bumi-manusia.jpg', 1, 'Minke, pemuda terpelajar Jawa, jatuh cinta kepada Annelies, putri Nyai Ontosoroh. Di balik kisah cinta mereka, novel ini membongkar ketidakadilan kolonialisme, hukum yang berpihak pada penguasa, dan perjuangan manusia untuk meraih martabat.', 'https://id.wikipedia.org/wiki/Bumi_Manusia'),
(23, 'Negeri 5 Menara', 'A. Fuadi', 'Gramedia Pustaka Utama', 2009, 'assets/covers/negeri-5-menara.jpg', 5, 'Alif dikirim ke Pondok Madani dan bertemu lima sahabat dari berbagai daerah. Ikrar "man jadda wajada" menumbuhkan mimpi mereka menempuh pendidikan di luar negeri, sambil dibimbing sosok kharismatik Ustad Salman.', 'https://id.wikipedia.org/wiki/Negeri_5_Menara'),
(24, 'Perahu Kertas', 'Dee Lestari', 'Truedee Books', 2009, 'assets/covers/perahu-kertas.jpg', 4, 'Kugy dan Keenan dipertemukan oleh kecintaan pada seni: Kugy menulis dongeng, Keenan melukis. Persahabatan mereka berubah menjadi cinta yang harus melewati jarak, pilihan hidup, dan mimpi masing-masing.', 'https://id.wikipedia.org/wiki/Perahu_Kertas'),
(25, 'Ayat-Ayat Cinta', 'Habiburrahman El Shirazy', 'Republika', 2004, 'assets/covers/ayat-ayat-cinta.jpg', 100, 'Fahri, mahasiswa Indonesia di Al-Azhar, hidup dalam pusaran cinta dan ujian iman. Hubungannya dengan Aisha, Maria, dan Nurul membuatnya belajar tentang kesabaran, keadilan, dan makna cinta yang diridhai Allah.', 'https://id.wikipedia.org/wiki/Ayat-Ayat_Cinta_(novel)'),
(26, 'Cantik Itu Luka', 'Eka Kurniawan', 'AKY Press & Penerbit Jendela', 2002, 'assets/covers/cantik-itu-luka.jpg', 3, 'Dewi Ayu, perempuan tercantik di Halimunda, menyimpan luka panjang dari masa kolonial hingga Orde Baru. Melalui kisah anak-anaknya, Eka Kurniawan merajut sejarah kekerasan dan keindahan dalam gaya magis-realis.', 'https://id.wikipedia.org/wiki/Cantik_itu_Luka'),
(27, 'Pulang', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2012, 'assets/covers/pulang.jpg', 3, 'Dimas Suryo, eksil politik 1965, hidup di Paris selama puluhan tahun. Ketika kembali ke Indonesia, ia dan keluarganya harus berhadapan dengan luka sejarah, rahasia masa lalu, dan harga dari kesetiaan.', 'https://id.wikipedia.org/wiki/Pulang_(novel_Leila_S._Chudori)'),
(28, 'Filosofi Teras', 'Henry Manampiring', 'Penerbit Buku Kompas', 2018, 'assets/covers/filosofi-teras.jpg', 5, 'Pengantar praktis filsafat Stoisisme untuk kehidupan modern. Henry Manampiring menjelaskan dikotomi kendali, mengelola emosi, dan membangun ketenangan batin agar tidak mudah cemas menghadapi hal-hal di luar kendali.', 'https://id.wikipedia.org/wiki/Filosofi_Teras'),
(29, 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 2008, 'assets/covers/clean-code.jpg', 2, 'Panduan Robert C. Martin tentang menulis kode yang mudah dibaca, dirawat, dan diuji. Membahas penamaan, fungsi, komentar, penanganan error, dan refactoring lewat contoh nyata dari dunia pemrograman.', 'https://www.oreilly.com/library/view/clean-code-a/9780136083238/'),
(30, 'Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'Harper', 2015, 'assets/covers/sapiens.jpg', 3, 'Sejarah singkat umat manusia, dari revolusi kognitif hingga revolusi sains. Yuval Noah Harari menelaah bagaimana mitos bersama, pertanian, uang, agama, dan kapitalisme membentuk masyarakat manusia, serta pertanyaan tentang kebahagiaan dan masa depan.', 'https://www.ynharari.com/book/sapiens-2/'),
(31, 'The Adventures of Sherlock Holmes', 'Arthur Conan Doyle', 'Project Gutenberg', 1892, NULL, 999, 'Kumpulan dua belas cerita detektif klasik yang menampilkan Sherlock Holmes dan Dr. Watson dalam memecahkan berbagai misteri di London. Buku digital domain publik yang bisa dibaca gratis.', 'https://www.gutenberg.org/ebooks/1661'),
(32, 'Pride and Prejudice', 'Jane Austen', 'Project Gutenberg', 1813, NULL, 999, 'Novel klasik tentang Elizabeth Bennet dan Mr. Darcy yang mengeksplorasi cinta, martabat, dan prasangka di masyarakat Inggris abad ke-19. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/1342'),
(33, 'Alice''s Adventures in Wonderland', 'Lewis Carroll', 'Project Gutenberg', 1865, NULL, 999, 'Alice jatuh ke dunia ajaib penuh makhluk aneh dan petualangan sureal. Cerita fantasi klasik domain publik yang bisa dibaca gratis secara digital.', 'https://www.gutenberg.org/ebooks/11'),
(34, 'Frankenstein; Or, The Modern Prometheus', 'Mary Wollstonecraft Shelley', 'Project Gutenberg', 1818, NULL, 999, 'Kisah Victor Frankenstein dan makhluk yang ia ciptakan, sebuah novel gothic tentang ambisi ilmiah, tanggung jawab, dan makna kemanusiaan. Domain publik.', 'https://www.gutenberg.org/ebooks/84'),
(35, 'The Art of War', 'Sun Tzu', 'Project Gutenberg', 1910, NULL, 999, 'Karya strategi militer klasik Tiongkok yang berpengaruh luas dalam kepemimpinan, bisnis, dan pengambilan keputusan. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/132'),
(36, 'The Adventures of Tom Sawyer', 'Mark Twain', 'Project Gutenberg', 1876, NULL, 999, 'Petualangan Tom Sawyer di kota kecil Amerika sepanjang Sungai Mississippi, penuh kenakalan, persahabatan, dan keberanian. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/74'),
(37, 'A Tale of Two Cities', 'Charles Dickens', 'Project Gutenberg', 1859, NULL, 999, 'Novel sejarah berlatar London dan Paris pada masa Revolusi Prancis, mengisahkan pengorbanan, cinta, dan penebusan. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/98'),
(38, 'Moby-Dick; or, The Whale', 'Herman Melville', 'Project Gutenberg', 1851, NULL, 999, 'Perjalanan Kapten Ahab mengejar paus putih Moby Dick, sebuah epik laut tentang obsesi dan alam. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/2701'),
(39, 'The Wonderful Wizard of Oz', 'L. Frank Baum', 'Project Gutenberg', 1900, NULL, 999, 'Dorothy tersapu ke Negeri Oz dan berpetualang menuju Kota Zamrud bersama teman-teman barunya. Buku digital domain publik untuk semua usia.', 'https://www.gutenberg.org/ebooks/55'),
(40, 'The Republic', 'Plato', 'Project Gutenberg', 1888, NULL, 999, 'Dialog filosofis Plato tentang keadilan, tatanan masyarakat ideal, dan bentuk pemerintahan. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/1497'),
(41, 'The Origin of Species', 'Charles Darwin', 'Project Gutenberg', 1859, NULL, 999, 'Karya ilmiah Charles Darwin yang meletakkan dasar teori evolusi melalui seleksi alam. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/1228'),
(42, 'Narrative of the Life of Frederick Douglass', 'Frederick Douglass', 'Project Gutenberg', 1845, NULL, 999, 'Otobiografi Frederick Douglass tentang perjuangannya dari perbudakan menuju kebebasan dan pendidikan. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/23'),
(43, 'Hujan', 'Tere Liye', 'Gramedia Pustaka Utama', 2016, NULL, 8, 'Kisah Lail dan Esok di masa depan ketika bencana alam mengubah peradaban. Novel tentang kehilangan, persahabatan, dan arti melupakan.', 'https://id.wikipedia.org/wiki/Hujan_(novel)'),
(44, 'Bumi', 'Tere Liye', 'Gramedia Pustaka Utama', 2014, NULL, 8, 'Petualangan Raib, Seli, dan Ali ke dunia paralel penuh klan dengan kekuatan berbeda. Awal seri fantasi Bumi yang populer di Indonesia.', 'https://id.wikipedia.org/wiki/Bumi_(novel)'),
(45, 'Matahari', 'Tere Liye', 'Gramedia Pustaka Utama', 2016, NULL, 7, 'Lanjutan petualangan Raib, Seli, dan Ali di Klan Matahari. Mereka menghadapi rahasia besar yang mengancam keseimbangan antar klan.', 'https://id.wikipedia.org/wiki/Matahari_(novel)'),
(46, 'Bulan', 'Tere Liye', 'Gramedia Pustaka Utama', 2015, NULL, 7, 'Raib dan teman-temannya melanjutkan perjalanan ke Klan Bulan. Konflik antar dunia paralel semakin memanas dalam petualangan penuh kejutan.', 'https://id.wikipedia.org/wiki/Bulan_(novel)'),
(47, 'Rindu', 'Tere Liye', 'Republika', 2014, NULL, 6, 'Kisah perjalanan haji dengan kapal Blitar Holland di masa lalu, tentang lima penumpang dengan cerita hidup yang menyentuh hati.', 'https://id.wikipedia.org/wiki/Rindu_(novel)'),
(48, 'Pulang-Pergi', 'Tere Liye', 'Sabak Grip', 2021, NULL, 6, 'Bujang kembali beraksi dalam dunia para pembunuh bayaran. Aksi, keluarga, dan pengkhianatan berpadu dalam cerita yang menegangkan.', 'https://id.wikipedia.org/wiki/Pulang-Pergi'),
(49, 'Dilan: Dia adalah Dilanku Tahun 1990', 'Pidi Baiq', 'Pastel Books', 2014, NULL, 10, 'Kisah cinta remaja Milea dan Dilan di Bandung tahun 1990. Dilan yang unik dan romantis membuat kisah SMA terasa hangat dan jenaka.', 'https://id.wikipedia.org/wiki/Dilan:_Dia_adalah_Dilanku_Tahun_1990'),
(50, 'Dilan Bagian Kedua: Dia adalah Dilanku Tahun 1991', 'Pidi Baiq', 'Pastel Books', 2015, NULL, 8, 'Kelanjutan kisah Milea dan Dilan. Hubungan mereka diuji oleh jarak, pilihan, dan kedewasaan yang mulai tumbuh.', 'https://id.wikipedia.org/wiki/Dilan_Bagian_Kedua:_Dia_adalah_Dilanku_Tahun_1991'),
(51, 'Sang Pemimpi', 'Andrea Hirata', 'Bentang Pustaka', 2006, NULL, 6, 'Kisah Ikal, Arai, dan Jimbron mengejar mimpi kuliah ke Prancis. Novel inspiratif tentang persahabatan dan kekuatan mimpi.', 'https://id.wikipedia.org/wiki/Sang_Pemimpi'),
(52, 'Edensor', 'Andrea Hirata', 'Bentang Pustaka', 2007, NULL, 5, 'Petualangan Ikal dan Arai di Eropa saat mengejar pendidikan. Perjalanan budaya, persahabatan, dan mimpi yang melampaui batas.', 'https://id.wikipedia.org/wiki/Edensor_(novel)'),
(53, 'Tenggelamnya Kapal Van der Wijck', 'Hamka', 'Gema Insani', 1938, NULL, 6, 'Kisah cinta tragis Zainuddin dan Hayati yang terhalang adat Minangkabau. Karya klasik sastra Indonesia yang penuh nilai moral.', 'https://id.wikipedia.org/wiki/Tenggelamnya_Kapal_Van_der_Wijck'),
(54, 'Di Bawah Lindungan Ka''bah', 'Hamka', 'Gema Insani', 1938, NULL, 5, 'Novel klasik Hamka tentang cinta, pengorbanan, dan keteguhan iman dalam latar masyarakat Minangkabau dan Tanah Suci.', 'https://id.wikipedia.org/wiki/Di_Bawah_Lindungan_Ka%27bah_(novel)'),
(55, 'Ronggeng Dukuh Paruk', 'Ahmad Tohari', 'Gramedia Pustaka Utama', 1982, NULL, 5, 'Kisah Srintil, penari ronggeng dari Dukuh Paruk, yang hidupnya terjalin dengan gejolak sosial-politik pedesaan Jawa.', 'https://id.wikipedia.org/wiki/Ronggeng_Dukuh_Paruk'),
(56, '5 cm', 'Donny Dhirgantoro', 'Grasindo', 2005, NULL, 7, 'Lima sahabat dengan mimpi besar memutuskan mendaki Mahameru. Novel motivasi tentang persahabatan, keyakinan, dan cinta tanah air.', 'https://id.wikipedia.org/wiki/5_cm_(novel)'),
(57, 'Surat Kecil untuk Tuhan', 'Agnes Davonar', 'Inandra Published', 2008, NULL, 6, 'Kisah nyata perjuangan Gita Sesa Wanda Cantika melawan kanker. Surat-surat kecilnya menjadi pengingat tentang harapan dan ketegaran.', 'https://id.wikipedia.org/wiki/Surat_Kecil_untuk_Tuhan'),
(58, 'Sebuah Seni untuk Bersikap Bodo Amat', 'Mark Manson', 'Gramedia Widiasarana Indonesia', 2016, NULL, 8, 'Buku pengembangan diri yang mengajak pembaca fokus pada hal yang benar-benar penting dan berdamai dengan keterbatasan hidup.', 'https://en.wikipedia.org/wiki/The_Subtle_Art_of_Not_Giving_a_F*ck'),
(59, 'Atomic Habits', 'James Clear', 'Gramedia Pustaka Utama', 2018, NULL, 8, 'Panduan praktis membangun kebiasaan kecil yang berdampak besar. Membahas sistem, identitas, dan perubahan perilaku secara bertahap.', 'https://jamesclear.com/atomic-habits'),
(60, 'The Psychology of Money', 'Morgan Housel', 'Harriman House', 2020, NULL, 6, 'Kumpulan pelajaran tentang bagaimana perilaku dan emosi memengaruhi keputusan keuangan, lebih dari sekadar pengetahuan teknis.', 'https://www.morganhousel.com/'),
(61, 'Bahasa Inggris: Work in Progress (Kelas X)', 'Budi Hermawan, Dwi Haryanti, Nining Suryaningsih', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Bahasa Inggris SMA/SMK Kelas X Kurikulum Merdeka. Melatih keterampilan menyimak, berbicara, membaca, dan menulis.', 'https://buku.kemendikdasmen.go.id/katalog/Bahasa-Inggris-Work-in-Progress-Kelas-X'),
(62, 'Matematika untuk SMA/SMK Kelas X', 'Dicky Susanto, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Matematika Kelas X Kurikulum Merdeka. Membahas eksponen, logaritma, barisan, trigonometri, statistika, dan peluang.', 'https://buku.kemendikdasmen.go.id/katalog/Matematika-untuk-SMA-SMK-Kelas-X'),
(63, 'Ilmu Pengetahuan Alam (IPA) Kelas X', 'Ayu Rahayu, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks IPA SMA Kelas X Kurikulum Merdeka. Mengintegrasikan fisika, kimia, dan biologi melalui pendekatan ilmiah.', 'https://buku.kemendikdasmen.go.id/katalog/Ilmu-Pengetahuan-Alam-SMA-Kelas-X'),
(64, 'Ilmu Pengetahuan Sosial (IPS) Kelas X', 'Sari Oktafiana, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks IPS SMA Kelas X Kurikulum Merdeka. Membahas sejarah, sosiologi, ekonomi, dan geografi secara terpadu.', 'https://buku.kemendikdasmen.go.id/katalog/Ilmu-Pengetahuan-Sosial-SMA-Kelas-X'),
(65, 'Pendidikan Pancasila untuk SMA/SMK Kelas X', 'Abdul Waidl, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Pendidikan Pancasila Kelas X Kurikulum Merdeka. Menguatkan pemahaman Pancasila, UUD 1945, dan kewarganegaraan.', 'https://buku.kemendikdasmen.go.id/katalog/Pendidikan-Pancasila-dan-Kewarganegaraan-SMA-SMK-Kelas-X'),
(66, 'Informatika untuk SMA Kelas X', 'Mushthofa, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Informatika Kelas X Kurikulum Merdeka. Mengenalkan berpikir komputasional, teknologi informasi, algoritma, dan dampak sosial informatika.', 'https://buku.kemendikdasmen.go.id/katalog/Informatika-SMA-Kelas-X'),
(67, 'Sejarah untuk SMA/SMK Kelas X', 'Restu Gunawan, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Sejarah Kelas X Kurikulum Merdeka. Mengajak siswa memahami sejarah Indonesia dan dunia melalui penelitian dan berpikir kritis.', 'https://buku.kemendikdasmen.go.id/katalog/Sejarah-SMA-SMK-Kelas-X'),
(68, 'Dracula', 'Bram Stoker', 'Project Gutenberg', 1897, NULL, 999, 'Novel horor gothic klasik tentang Count Dracula dan upaya sekelompok orang menghentikan teror vampir. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/345'),
(69, 'The Great Gatsby', 'F. Scott Fitzgerald', 'Project Gutenberg Australia', 1925, NULL, 999, 'Kisah Jay Gatsby dan obsesinya pada Daisy Buchanan, potret gemerlap dan hampa American Dream era 1920-an. Tautan baca digital legal.', 'https://gutenberg.net.au/ebooks02/0200041h.html'),
(70, 'Crime and Punishment', 'Fyodor Dostoevsky', 'Project Gutenberg', 1866, NULL, 999, 'Novel psikologis tentang Raskolnikov, mahasiswa miskin yang melakukan pembunuhan dan bergulat dengan rasa bersalah. Domain publik.', 'https://www.gutenberg.org/ebooks/2554'),
(71, 'The Picture of Dorian Gray', 'Oscar Wilde', 'Project Gutenberg', 1890, NULL, 999, 'Dorian Gray tetap muda sementara potretnya menua dan mencatat dosa-dosanya. Novel filosofis tentang moralitas dan keindahan.', 'https://www.gutenberg.org/ebooks/174'),
(72, 'A Christmas Carol', 'Charles Dickens', 'Project Gutenberg', 1843, NULL, 999, 'Ebenezer Scrooge yang kikir dikunjungi tiga roh Natal yang mengubah hidupnya. Cerita klasik tentang penyesalan dan kebaikan.', 'https://www.gutenberg.org/ebooks/46'),
(73, 'The Prince', 'Niccolò Machiavelli', 'Project Gutenberg', 1532, NULL, 999, 'Risalah politik klasik tentang kekuasaan, kepemimpinan, dan strategi memerintah. Buku digital domain publik.', 'https://www.gutenberg.org/ebooks/1232'),
(74, 'Bahasa Indonesia: Cerdas Cergas Berbahasa dan Bersastra Indonesia (Kelas XI)', 'Heny Marwati, K. Waskitaningtyas', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Bahasa Indonesia SMA/SMK Kelas XI Kurikulum Merdeka. Materi teks argumentasi, berita, cerpen, puisi, drama, dan karya ilmiah.', 'https://buku.kemdikbud.go.id/katalog/Bahasa-Indonesia-Tingkat-Lanjut-Cakap-Berbahasa-dan-Bersastra-Indonesia-untuk-SMA-MA-Kelas-XI'),
(75, 'Bahasa Indonesia: Cerdas Cergas Berbahasa dan Bersastra Indonesia (Kelas XII)', 'Bambang Trimansyah', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Bahasa Indonesia SMA/SMK Kelas XII Kurikulum Merdeka. Fokus pada teks artikel, novel sejarah, dan penulisan reflektif.', 'https://buku.kemdikbud.go.id/katalog/Cerdas-Cergas-Berbahasa-dan-Bersastra-Indonesia-untuk-SMA-SMKMA-Kelas-XII'),
(76, 'Matematika untuk SMA/SMK Kelas XI', 'Dicky Susanto, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Matematika Kelas XI Kurikulum Merdeka. Membahas komposisi fungsi, matriks, lingkaran, statistika, dan regresi.', 'https://buku.kemdikbud.go.id/katalog/Matematika-untuk-SMA-SMK-Kelas-XI'),
(77, 'Matematika untuk SMA/MA Kelas XII', 'Mohammad Tohir, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Matematika Kelas XII Kurikulum Merdeka. Membahas transformasi fungsi, busur dan juring lingkaran, serta kombinatorik.', 'https://buku.kemdikbud.go.id/katalog/Matematika-untuk-SMA-MA-Kelas-XII'),
(78, 'Bahasa Inggris: English for Change (Kelas XI)', 'Puji Astuti, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Bahasa Inggris SMA/MA Kelas XI Kurikulum Merdeka. Mengembangkan kemampuan berbahasa Inggris melalui isu-isu kontekstual.', 'https://buku.kemdikbud.go.id/katalog/Bahasa-Inggris-English-for-Change-untuk-SMA-MA-Kelas-XI'),
(79, 'Bahasa Inggris: Life Today (Kelas XII)', 'Susanti Retno Hardini, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Bahasa Inggris SMA/MA Kelas XII Kurikulum Merdeka. Berfokus pada teks naratif, argumentatif, dan komunikasi kontekstual.', 'https://buku.kemdikbud.go.id/katalog/Bahasa-Inggris-Life-Today-untuk-SMA-MA-Kelas-XII'),
(80, 'Informatika untuk SMA Kelas XI', 'Auzi Asfarian, dkk.', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks Informatika Kelas XI Kurikulum Merdeka. Membahas jaringan komputer, strategi algoritmik, pemrograman, dan analisis data.', 'https://buku.kemdikbud.go.id/katalog/Informatika-untuk-SMA-Kelas-XI'),
(81, 'Informatika untuk SMA Kelas XII', 'Irya Wisnubhadra, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Informatika Kelas XII Kurikulum Merdeka. Membahas praktik lintas bidang, dampak sosial informatika, dan proyek kolaboratif.', 'https://buku.kemdikbud.go.id/katalog/Informatika-untuk-SMA-Kelas-XII'),
(82, 'Pendidikan Agama Islam dan Budi Pekerti Kelas X', 'Ahmad Taufik, Nurwastuti Setyowati', 'Kemdikbudristek', 2021, NULL, 99, 'Buku teks PAI dan Budi Pekerti SMA/SMK Kelas X Kurikulum Merdeka. Membahas akidah, akhlak, ibadah, dan sejarah peradaban Islam.', 'https://buku.kemdikbud.go.id/katalog/Pendidikan-Agama-Islam-dan-Budi-Pekerti-untuk-SMA-SMK-Kelas-X'),
(83, 'Pendidikan Agama Islam dan Budi Pekerti Kelas XI', 'Abd. Rahman, Hery Nugroho', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks PAI dan Budi Pekerti SMA/SMK Kelas XI Kurikulum Merdeka. Menguatkan karakter, toleransi, dan pemahaman ajaran Islam.', 'https://buku.kemdikbud.go.id/katalog/Pendidikan-Agama-Islam-dan-Budi-Pekerti-untuk-SMA-SMK-Kelas-XI'),
(84, 'Pendidikan Agama Islam dan Budi Pekerti Kelas XII', 'Rohmat Chozin, Untoro', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks PAI dan Budi Pekerti SMA/SMK Kelas XII Kurikulum Merdeka. Membahas warisan Islam, moderasi beragama, dan etika bermedia.', 'https://buku.kemdikbud.go.id/katalog/Pendidikan-Agama-Islam-dan-Budi-Pekerti-untuk-SMA-SMK-Kelas-XII'),
(85, 'Fisika untuk SMA/MA Kelas XI', 'Marianna Magdalena Radjawane, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Fisika SMA/MA Kelas XI Kurikulum Merdeka. Membahas vektor, kinematika, dinamika, gelombang, dan fluida.', 'https://buku.kemdikbud.go.id/katalog/Fisika-untuk-SMA-MA-Kelas-XI'),
(86, 'Fisika untuk SMA/MA Kelas XII', 'Sunardi, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Fisika SMA/MA Kelas XII Kurikulum Merdeka. Membahas listrik, medan magnet, gelombang elektromagnetik, dan fisika modern.', 'https://buku.kemdikbud.go.id/katalog/Fisika-untuk-SMA-MA-Kelas-XII'),
(87, 'Biologi untuk SMA/MA Kelas XI', 'Rini Solihat, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Biologi SMA/MA Kelas XI Kurikulum Merdeka. Membahas sel, sistem organ, pertumbuhan, dan keanekaragaman hayati.', 'https://buku.kemdikbud.go.id/katalog/Biologi-untuk-SMA-MA-Kelas-XI'),
(88, 'Biologi untuk SMA/MA Kelas XII', 'Lina Herlina, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Biologi SMA/MA Kelas XII Kurikulum Merdeka. Membahas genetika, evolusi, bioteknologi, dan ekologi.', 'https://buku.kemdikbud.go.id/katalog/Biologi-untuk-SMA-MA-Kelas-XII'),
(89, 'Kimia untuk SMA/MA Kelas XI', 'Munasprianto Ramli, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Kimia SMA/MA Kelas XI Kurikulum Merdeka. Membahas struktur atom, ikatan kimia, stoikiometri, dan termokimia.', 'https://buku.kemdikbud.go.id/katalog/Kimia-untuk-SMA-MA-Kelas-XI'),
(90, 'Kimia untuk SMA/MA Kelas XII', 'Harjana, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Kimia SMA/MA Kelas XII Kurikulum Merdeka. Membahas laju reaksi, kesetimbangan, elektrokimia, dan senyawa karbon.', 'https://buku.kemdikbud.go.id/katalog/Kimia-untuk-SMA-MA-Kelas-XII'),
(91, 'Ekonomi untuk SMA/MA Kelas XI', 'Yeni Fitriani, Aisyah Nurjanah', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Ekonomi SMA/MA Kelas XI Kurikulum Merdeka. Membahas badan usaha, ketenagakerjaan, pendapatan nasional, dan kebijakan fiskal.', 'https://buku.kemdikbud.go.id/katalog/Ekonomi-untuk-SMA-MA-Kelas-XI'),
(92, 'Ekonomi untuk SMA/MA Kelas XII', 'Sari Dwi Astuti, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Ekonomi SMA/MA Kelas XII Kurikulum Merdeka. Membahas akuntansi, persamaan dasar akuntansi, dan laporan keuangan.', 'https://buku.kemdikbud.go.id/katalog/Ekonomi-untuk-SMA-MA-Kelas-XII'),
(93, 'Sosiologi untuk SMA Kelas XI', 'Joan Hesti Gita Purwasih, dkk.', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Sosiologi SMA Kelas XI Kurikulum Merdeka. Membahas kelompok sosial, konflik, harmoni sosial, dan masyarakat multikultural.', 'https://buku.kemdikbud.go.id/katalog/Sosiologi-untuk-SMA-Kelas-XI'),
(94, 'Geografi untuk SMA Kelas XI', 'Budi Handoyo', 'Kemdikbudristek', 2022, NULL, 99, 'Buku teks Geografi SMA Kelas XI Kurikulum Merdeka. Membahas posisi strategis Indonesia, biosfer, dan lingkungan hidup.', 'https://buku.kemdikbud.go.id/katalog/Geografi-untuk-SMA-Kelas-XI'),
(95, 'Sitti Nurbaya: Kasih Tak Sampai', 'Marah Rusli', 'Balai Pustaka', 1922, NULL, 20, 'Novel klasik Indonesia tentang cinta Sitti Nurbaya dan Samsulbahri yang kandas karena adat dan keserakahan Datuk Meringgih. Karya sastra penting Melayu-Indonesia.', 'https://id.wikisource.org/wiki/Sitti_Nurbaya'),
(96, 'Salah Asuhan', 'Abdul Muis', 'Balai Pustaka', 1928, NULL, 20, 'Novel tentang Hanafi yang terjebak antara budaya Barat dan Timur, berujung tragis. Karya besar yang mengkritik pemujaan berlebihan terhadap budaya asing.', 'https://id.wikisource.org/wiki/Salah_Asuhan'),
(97, 'Layar Terkembang', 'Sutan Takdir Alisjahbana', 'Balai Pustaka', 1936, NULL, 20, 'Novel tentang dua saudari Tuti dan Maria yang mewakili semangat emansipasi perempuan Indonesia. Klasik sastra Pujangga Baru.', 'https://id.wikisource.org/wiki/Layar_Terkembang'),
(98, 'Azab dan Sengsara', 'Merari Siregar', 'Balai Pustaka', 1920, NULL, 20, 'Novel modern Indonesia pertama yang mengisahkan kisah cinta Mariamin dan Aminuddin yang terhalang adat kawin paksa.', 'https://id.wikisource.org/wiki/Azab_dan_Sengsara'),
(99, 'Si Doel Anak Betawi', 'Aman Datuk Majoindo', 'Balai Pustaka', 1932, NULL, 20, 'Cerita tentang Doel, anak Betawi yang berpendidikan modern namun tetap berhadapan dengan realitas budaya dan kolonial. Klasik sastra Indonesia.', 'https://id.wikisource.org/wiki/Si_Doel_Anak_Betawi'),
(100, 'Habis Gelap Terbitlah Terang', 'R.A. Kartini', 'Balai Pustaka', 1911, NULL, 30, 'Kumpulan surat-surat R.A. Kartini yang menggambarkan pemikirannya tentang pendidikan, emansipasi perempuan, dan kemajuan bangsa.', 'https://id.wikisource.org/wiki/Habis_Gelap_Terbitlah_Terang'),
(101, 'Laut Bercerita', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2017, NULL, 6, 'Kisah Biru Laut dan kawan-kawan aktivis yang diculik pada masa Orde Baru. Novel tentang kehilangan, ingatan, dan keberanian.', 'https://id.wikipedia.org/wiki/Laut_Bercerita'),
(102, 'Gadis Kretek', 'Ratih Kumala', 'Gramedia Pustaka Utama', 2012, NULL, 6, 'Pencarian sosok Jeng Yah dalam latar industri kretek Indonesia. Novel yang merajut sejarah, bisnis, dan cinta di balik rokok kretek.', 'https://id.wikipedia.org/wiki/Gadis_Kretek'),
(103, 'Supernova: Ksatria, Puteri, dan Bintang Jatuh', 'Dee Lestari', 'Truedee Books', 2001, NULL, 6, 'Novel sains-fiksi-filosofis yang memadukan kisah cinta, sains, dan spiritualitas. Karya fenomenal yang membuka serial Supernova.', 'https://id.wikipedia.org/wiki/Supernova:_Ksatria,_Puteri,_dan_Bintang_Jatuh'),
(104, 'Rectoverso', 'Dee Lestari', 'Bentang Pustaka', 2008, NULL, 6, 'Kumpulan cerita pendek dan musik tentang cinta dalam berbagai bentuk. Setiap cerita menghadirkan sudut pandang unik tentang hubungan manusia.', 'https://id.wikipedia.org/wiki/Rectoverso_(album)'),
(105, 'Ranah 3 Warna', 'A. Fuadi', 'Gramedia Pustaka Utama', 2011, NULL, 6, 'Kelanjutan Negeri 5 Menara. Alif berjuang kuliah di Bandung sambil mengejar mimpi ke Amerika, dengan mantra man jadda wajada.', 'https://id.wikipedia.org/wiki/Ranah_3_Warna_(novel)'),
(106, 'Rantau 1 Muara', 'A. Fuadi', 'Gramedia Pustaka Utama', 2013, NULL, 5, 'Penutup trilogi Negeri 5 Menara. Alif merantau ke berbagai negara dan akhirnya menemukan makna pulang dan pengabdian.', 'https://id.wikipedia.org/wiki/Rantau_1_Muara'),
(107, 'Komet Minor', 'Tere Liye', 'Gramedia Pustaka Utama', 2019, NULL, 7, 'Lanjutan seri Bumi. Petualangan Raib, Seli, dan Ali berlanjut menghadapi ancaman besar di dunia paralel.', 'https://id.wikipedia.org/wiki/Komet_Minor'),
(108, 'Selena', 'Tere Liye', 'Gramedia Pustaka Utama', 2020, NULL, 7, 'Kisah masa kecil Selena di Klan Bulan. Novel yang mengungkap latar belakang guru tangguh dalam serial Bumi.', 'https://id.wikipedia.org/wiki/Selena_(novel)'),
(109, 'Si Anak Kuat', 'Tere Liye', 'Republika', 2018, NULL, 7, 'Kisah Amelia, anak perempuan tangguh dari keluarga sederhana yang berjuang melawan keterbatasan dengan semangat belajar.', 'https://www.gramedia.com/products/si-anak-kuat'),
(110, 'Negeri Para Bedebah', 'Tere Liye', 'Gramedia Pustaka Utama', 2012, NULL, 6, 'Thriller politik tentang Thomas, konsultan keuangan yang terseret konflik kekuasaan, bank, dan konspirasi elite negeri.', 'https://id.wikipedia.org/wiki/Negeri_Para_Bedebah'),
(111, 'Bidadari-Bidadari Surga', 'Tere Liye', 'Republika', 2008, NULL, 6, 'Kisah keluarga sederhana di Lembah Lahambay. Laisa dan adik-adiknya berjuang demi pendidikan dan martabat keluarga.', 'https://id.wikipedia.org/wiki/Bidadari-Bidadari_Surga'),
(112, 'Koala Kumal', 'Raditya Dika', 'Gagas Media', 2015, NULL, 8, 'Kumpulan cerita humor Raditya Dika tentang patah hati, hubungan, dan proses move on dengan gaya jenaka khasnya.', 'https://id.wikipedia.org/wiki/Koala_Kumal_(buku)'),
(113, 'Manusia Setengah Salmon', 'Raditya Dika', 'Gagas Media', 2011, NULL, 7, 'Kumpulan cerita komedi tentang perpindahan, keluarga, dan kedewasaan. Raditya Dika menulis dengan humor yang relatable.', 'https://id.wikipedia.org/wiki/Manusia_Setengah_Salmon'),
(114, 'Kambing Jantan', 'Raditya Dika', 'Gagas Media', 2005, NULL, 7, 'Buku komedi yang berawal dari blog, berisi cerita-cerita lucu kehidupan Raditya Dika saat kuliah di Australia.', 'https://id.wikipedia.org/wiki/Kambing_Jantan:_Sebuah_Catatan_Harian_Pelajar_Bodoh'),
(115, 'The Adventures of Huckleberry Finn', 'Mark Twain', 'Project Gutenberg', 1884, NULL, 999, 'Petualangan Huck Finn dan Jim menyusuri Sungai Mississippi, novel klasik Amerika tentang kebebasan dan persahabatan.', 'https://www.gutenberg.org/ebooks/76'),
(116, 'Jane Eyre', 'Charlotte Brontë', 'Project Gutenberg', 1847, NULL, 999, 'Kisah Jane Eyre, yatim piatu yang tumbuh menjadi wanita mandiri dan jatuh cinta pada Mr. Rochester. Klasik tentang integritas dan cinta.', 'https://www.gutenberg.org/ebooks/1260'),
(117, 'Wuthering Heights', 'Emily Brontë', 'Project Gutenberg', 1847, NULL, 999, 'Kisah cinta gelap dan obsesif antara Heathcliff dan Catherine di dataran Yorkshire. Novel gothic klasik yang kuat dan emosional.', 'https://www.gutenberg.org/ebooks/768'),
(118, 'Little Women', 'Louisa May Alcott', 'Project Gutenberg', 1868, NULL, 999, 'Kisah empat saudari March—Meg, Jo, Beth, dan Amy—tumbuh dewasa di Amerika masa Perang Saudara. Novel hangat tentang keluarga.', 'https://www.gutenberg.org/ebooks/514'),
(119, 'The Time Machine', 'H. G. Wells', 'Project Gutenberg', 1895, NULL, 999, 'Seorang ilmuwan melakukan perjalanan ke masa depan yang jauh dan menemukan nasib mengejutkan umat manusia. Klasik fiksi ilmiah.', 'https://www.gutenberg.org/ebooks/35'),
(120, 'War and Peace', 'Leo Tolstoy', 'Project Gutenberg', 1869, NULL, 999, 'Epik besar tentang masyarakat Rusia saat invasi Napoleon. Memadukan sejarah, perang, keluarga, dan pencarian makna hidup.', 'https://www.gutenberg.org/ebooks/2600'),
(121, 'The Odyssey', 'Homer', 'Project Gutenberg', -700, NULL, 999, 'Epik Yunani kuno tentang perjalanan panjang Odysseus kembali ke Ithaca setelah Perang Troya. Fondasi sastra dunia.', 'https://www.gutenberg.org/ebooks/1727'),
(122, 'Meditations', 'Marcus Aurelius', 'Project Gutenberg', 180, NULL, 999, 'Catatan pribadi Kaisar Romawi Marcus Aurelius tentang filsafat Stoik, kebajikan, dan cara menjalani hidup dengan tenang.', 'https://www.gutenberg.org/ebooks/2680');

-- --------------------------------------------------------

--
-- Table structure for table `kategoribuku`
--

CREATE TABLE `kategoribuku` (
  `KategoriID` int(11) NOT NULL,
  `NamaKategori` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kategoribuku`
--

INSERT INTO `kategoribuku` (`KategoriID`, `NamaKategori`) VALUES
(1, 'Novel'),
(2, 'Pemrograman'),
(3, 'Sains'),
(4, 'Sejarah'),
(5, 'Filsafat'),
(6, 'Biografi'),
(7, 'Agama'),
(8, 'Pendidikan'),
(9, 'Komik'),
(10, 'Teknologi');

-- --------------------------------------------------------

--
-- Table structure for table `kategoribuku_relasi`
--

CREATE TABLE `kategoribuku_relasi` (
  `KategoriBukuID` int(11) NOT NULL,
  `BukuID` int(11) NOT NULL,
  `KategoriID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kategoribuku_relasi`
--

INSERT INTO `kategoribuku_relasi` (`KategoriBukuID`, `BukuID`, `KategoriID`) VALUES
(1, 18, 8),
(2, 21, 1),
(3, 22, 1),
(4, 22, 4),
(5, 23, 1),
(6, 24, 1),
(7, 25, 1),
(8, 25, 7),
(9, 26, 1),
(10, 27, 1),
(11, 27, 4),
(12, 28, 5),
(13, 29, 2),
(14, 29, 10),
(15, 30, 3),
(16, 30, 4),
(17, 31, 1),
(18, 32, 1),
(19, 33, 1),
(20, 34, 1),
(21, 35, 4),
(22, 35, 5),
(23, 36, 1),
(24, 37, 1),
(25, 37, 4),
(26, 38, 1),
(27, 39, 1),
(28, 40, 5),
(29, 41, 3),
(30, 41, 4),
(31, 42, 4),
(32, 42, 6),
(33, 43, 1),
(34, 44, 1),
(35, 45, 1),
(36, 46, 1),
(37, 47, 1),
(38, 47, 7),
(39, 48, 1),
(40, 49, 1),
(41, 50, 1),
(42, 51, 1),
(43, 52, 1),
(44, 53, 1),
(45, 53, 7),
(46, 54, 1),
(47, 54, 7),
(48, 55, 1),
(49, 56, 1),
(50, 57, 1),
(51, 57, 6),
(52, 58, 5),
(53, 59, 5),
(54, 59, 8),
(55, 60, 5),
(56, 60, 8),
(57, 61, 8),
(58, 62, 3),
(59, 62, 8),
(60, 63, 3),
(61, 63, 8),
(62, 64, 4),
(63, 64, 8),
(64, 65, 8),
(65, 66, 2),
(66, 66, 8),
(67, 66, 10),
(68, 67, 4),
(69, 67, 8),
(70, 68, 1),
(71, 69, 1),
(72, 70, 1),
(73, 71, 1),
(74, 71, 5),
(75, 72, 1),
(76, 73, 4),
(77, 73, 5),
(78, 74, 8),
(79, 75, 8),
(80, 76, 3),
(81, 76, 8),
(82, 77, 3),
(83, 77, 8),
(84, 78, 8),
(85, 79, 8),
(86, 80, 2),
(87, 80, 8),
(88, 80, 10),
(89, 81, 2),
(90, 81, 8),
(91, 81, 10),
(92, 82, 7),
(93, 82, 8),
(94, 83, 7),
(95, 83, 8),
(96, 84, 7),
(97, 84, 8),
(98, 85, 3),
(99, 85, 8),
(100, 86, 3),
(101, 86, 8),
(102, 87, 3),
(103, 87, 8),
(104, 88, 3),
(105, 88, 8),
(106, 89, 3),
(107, 89, 8),
(108, 90, 3),
(109, 90, 8),
(110, 91, 8),
(111, 92, 8),
(112, 93, 4),
(113, 93, 8),
(114, 94, 3),
(115, 94, 8),
(116, 95, 1),
(117, 95, 4),
(118, 96, 1),
(119, 96, 4),
(120, 97, 1),
(121, 97, 4),
(122, 98, 1),
(123, 98, 4),
(124, 99, 1),
(125, 99, 4),
(126, 100, 4),
(127, 100, 6),
(128, 100, 8),
(129, 101, 1),
(130, 101, 4),
(131, 102, 1),
(132, 102, 4),
(133, 103, 1),
(134, 103, 3),
(135, 104, 1),
(136, 105, 1),
(137, 105, 8),
(138, 106, 1),
(139, 106, 8),
(140, 107, 1),
(141, 108, 1),
(142, 109, 1),
(143, 109, 8),
(144, 110, 1),
(145, 111, 1),
(146, 111, 7),
(147, 112, 1),
(148, 113, 1),
(149, 114, 1),
(150, 115, 1),
(151, 116, 1),
(152, 117, 1),
(153, 118, 1),
(154, 119, 1),
(155, 119, 3),
(156, 120, 1),
(157, 120, 4),
(158, 121, 1),
(159, 121, 4),
(160, 122, 5),
(161, 122, 6);

-- --------------------------------------------------------

--
-- Table structure for table `koleksipribadi`
--

CREATE TABLE `koleksipribadi` (
  `KoleksiID` int(11) NOT NULL,
  `UserID` int(11) NOT NULL,
  `BukuID` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `peminjaman`
--

CREATE TABLE `peminjaman` (
  `PeminjamanID` int(11) NOT NULL,
  `UserID` int(11) NOT NULL,
  `BukuID` int(11) NOT NULL,
  `TanggalPeminjaman` date NOT NULL,
  `TanggalPengembalian` date NOT NULL,
  `TanggalDikembalikan` date DEFAULT NULL,
  `StatusPeminjaman` varchar(50) NOT NULL DEFAULT 'Dipinjam'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ulasanbuku`
--

CREATE TABLE `ulasanbuku` (
  `UlasanID` int(11) NOT NULL,
  `UserID` int(11) NOT NULL,
  `BukuID` int(11) NOT NULL,
  `Ulasan` text DEFAULT NULL,
  `Rating` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `UserID` int(11) NOT NULL,
  `Username` varchar(255) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `Email` varchar(255) NOT NULL,
  `NamaLengkap` varchar(255) NOT NULL,
  `Alamat` text DEFAULT NULL,
  `Role` varchar(20) NOT NULL DEFAULT 'peminjam',
  `GoogleSub` varchar(64) DEFAULT NULL,
  `EmailTerverifikasi` tinyint(1) NOT NULL DEFAULT 0,
  `FotoProfil` varchar(500) DEFAULT NULL,
  `IsBlocked` tinyint(1) NOT NULL DEFAULT 0,
  `NoTelepon` varchar(30) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `login_attempt` (keamanan)
--

CREATE TABLE `login_attempt` (
  `AttemptID` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `AttemptKey` varchar(191) NOT NULL,
  `Username` varchar(191) DEFAULT NULL,
  `Berhasil` tinyint(1) NOT NULL DEFAULT 0,
  `Waktu` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`AttemptID`),
  KEY `idx_login_attempt_key_waktu` (`AttemptKey`,`Waktu`),
  KEY `idx_login_attempt_waktu` (`Waktu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_log` (jejak aksi sensitif)
--

CREATE TABLE `audit_log` (
  `AuditID` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `Waktu` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `UserID` int(11) DEFAULT NULL,
  `Username` varchar(191) DEFAULT NULL,
  `Aksi` varchar(100) NOT NULL,
  `Detail` text DEFAULT NULL,
  `IP` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`AuditID`),
  KEY `idx_audit_waktu` (`Waktu`),
  KEY `idx_audit_user` (`UserID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Indexes for dumped tables
--

ALTER TABLE `buku`
  ADD PRIMARY KEY (`BukuID`);

ALTER TABLE `kategoribuku`
  ADD PRIMARY KEY (`KategoriID`),
  ADD UNIQUE KEY `uniq_nama_kategori` (`NamaKategori`);

ALTER TABLE `kategoribuku_relasi`
  ADD PRIMARY KEY (`KategoriBukuID`),
  ADD UNIQUE KEY `uniq_relasi_buku_kategori` (`BukuID`,`KategoriID`),
  ADD KEY `BukuID` (`BukuID`),
  ADD KEY `KategoriID` (`KategoriID`);

ALTER TABLE `koleksipribadi`
  ADD PRIMARY KEY (`KoleksiID`),
  ADD UNIQUE KEY `uniq_koleksi_user_buku` (`UserID`,`BukuID`),
  ADD KEY `UserID` (`UserID`),
  ADD KEY `BukuID` (`BukuID`);

ALTER TABLE `peminjaman`
  ADD PRIMARY KEY (`PeminjamanID`),
  ADD KEY `UserID` (`UserID`),
  ADD KEY `BukuID` (`BukuID`);

ALTER TABLE `ulasanbuku`
  ADD PRIMARY KEY (`UlasanID`),
  ADD KEY `UserID` (`UserID`),
  ADD KEY `BukuID` (`BukuID`);

ALTER TABLE `user`
  ADD PRIMARY KEY (`UserID`),
  ADD UNIQUE KEY `Username` (`Username`),
  ADD UNIQUE KEY `idx_user_email` (`Email`),
  ADD UNIQUE KEY `idx_user_google_sub` (`GoogleSub`);

--
-- AUTO_INCREMENT
--

ALTER TABLE `buku` MODIFY `BukuID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=123;
ALTER TABLE `kategoribuku` MODIFY `KategoriID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;
ALTER TABLE `kategoribuku_relasi` MODIFY `KategoriBukuID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=162;
ALTER TABLE `koleksipribadi` MODIFY `KoleksiID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `peminjaman` MODIFY `PeminjamanID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `ulasanbuku` MODIFY `UlasanID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;
ALTER TABLE `user` MODIFY `UserID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- Constraints (relasi untuk phpMyAdmin Designer)
--

ALTER TABLE `kategoribuku_relasi`
  ADD CONSTRAINT `fk_relasi_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_relasi_kategori` FOREIGN KEY (`KategoriID`) REFERENCES `kategoribuku` (`KategoriID`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `koleksipribadi`
  ADD CONSTRAINT `fk_koleksi_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_koleksi_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `peminjaman`
  ADD CONSTRAINT `fk_peminjaman_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_peminjaman_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `ulasanbuku`
  ADD CONSTRAINT `fk_ulasan_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ulasan_buku` FOREIGN KEY (`BukuID`) REFERENCES `buku` (`BukuID`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `audit_log`
  ADD CONSTRAINT `fk_audit_user` FOREIGN KEY (`UserID`) REFERENCES `user` (`UserID`) ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
