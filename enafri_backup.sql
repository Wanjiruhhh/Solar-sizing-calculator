--
-- PostgreSQL database dump
--

\restrict XqdI9bxTafNPEIsfaqNtWpGAZsZw23CAnuIsLzs52eefSVd1UqOWertZ7H8cTXa

-- Dumped from database version 18.2
-- Dumped by pg_dump version 18.2

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: employee; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employee (
    employee_id integer NOT NULL,
    full_name character varying(100),
    role character varying(50),
    phone character varying(20),
    email character varying(150),
    hired_date date
);


ALTER TABLE public.employee OWNER TO postgres;

--
-- Name: employee_employee_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employee_employee_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employee_employee_id_seq OWNER TO postgres;

--
-- Name: employee_employee_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employee_employee_id_seq OWNED BY public.employee.employee_id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    order_id integer NOT NULL,
    user_id integer,
    phone character varying(20),
    amount numeric(10,2),
    mpesa_ref character varying(50),
    checkout_request_id character varying(100),
    status character varying(20) DEFAULT 'pending'::character varying,
    recommended_watts numeric(10,2),
    battery_capacity numeric(10,2),
    inverter_sizewatts numeric(10,2),
    number_ofpanels integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders_items (
    orderitems_id integer NOT NULL,
    order_id integer,
    product_id integer,
    quantity integer,
    unit_price numeric(10,2)
);


ALTER TABLE public.orders_items OWNER TO postgres;

--
-- Name: orders_items_orderitems_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_items_orderitems_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_items_orderitems_id_seq OWNER TO postgres;

--
-- Name: orders_items_orderitems_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_items_orderitems_id_seq OWNED BY public.orders_items.orderitems_id;


--
-- Name: orders_order_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_order_id_seq OWNER TO postgres;

--
-- Name: orders_order_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_order_id_seq OWNED BY public.orders.order_id;


--
-- Name: product; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product (
    product_id integer NOT NULL,
    product_name character varying(100),
    product_type character varying(100),
    description character varying(450),
    capacity character varying(100),
    price numeric(10,2),
    quantity integer
);


ALTER TABLE public.product OWNER TO postgres;

--
-- Name: product_product_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_product_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_product_id_seq OWNER TO postgres;

--
-- Name: product_product_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_product_id_seq OWNED BY public.product.product_id;


--
-- Name: solar_calculation; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.solar_calculation (
    calculation_id integer NOT NULL,
    user_id integer,
    monthlybill integer,
    roof_area numeric(10,2),
    sun_hours integer,
    recommended_watts integer,
    battery_capacity integer,
    inverter_sizewatts integer,
    number_ofpanels integer,
    calculation_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.solar_calculation OWNER TO postgres;

--
-- Name: solar_calculation_calculation_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.solar_calculation_calculation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.solar_calculation_calculation_id_seq OWNER TO postgres;

--
-- Name: solar_calculation_calculation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.solar_calculation_calculation_id_seq OWNED BY public.solar_calculation.calculation_id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    full_name character varying(150),
    email character varying(150),
    phone character varying(150),
    role character varying(20),
    password character varying(255),
    createdate timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_user_id_seq OWNER TO postgres;

--
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- Name: employee employee_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee ALTER COLUMN employee_id SET DEFAULT nextval('public.employee_employee_id_seq'::regclass);


--
-- Name: orders order_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN order_id SET DEFAULT nextval('public.orders_order_id_seq'::regclass);


--
-- Name: orders_items orderitems_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders_items ALTER COLUMN orderitems_id SET DEFAULT nextval('public.orders_items_orderitems_id_seq'::regclass);


--
-- Name: product product_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product ALTER COLUMN product_id SET DEFAULT nextval('public.product_product_id_seq'::regclass);


--
-- Name: solar_calculation calculation_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.solar_calculation ALTER COLUMN calculation_id SET DEFAULT nextval('public.solar_calculation_calculation_id_seq'::regclass);


--
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- Data for Name: employee; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employee (employee_id, full_name, role, phone, email, hired_date) FROM stdin;
1	Michael kamau	Owner	0789898970	michaelenafri@gmail.com	2025-12-08
2	Wanjiru Ngugi	General manager	0707898989	ngugienafri@gmail.com	2025-12-13
3	Lucy Naini	Logistics	0704040505	lucyenafri@gmail.com	2025-12-15
4	Emelda Nyambura	Accounts	0702322332	eldaenafri@gmail.com	2025-12-15
5	 Tsimbage Tsindori	Assistant manager	0714774117	tsienafri@gmail.com	2025-12-20
6	Jenny Achieng	Cleaner	0756566565	Jenniacheng@gmail.com	2025-12-13
7	 Peter kamande	 Offloader	0725825869	peterkama@gmail.com	2025-12-13
8	Kennedy mburu	Installation	0723366332	kennedym23@gmail.com	2025-12-15
9	Evans ndery	Installation	0745566452	Evans254@gmail.com	2025-12-15
10	Elizabeth Kendi	Installation	0700080093	Elizabethke@gmail.com	2025-12-23
11	Lenny korir	Installation	0780809889	Lennykorir@gmail.com	2025-12-23
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (order_id, user_id, phone, amount, mpesa_ref, checkout_request_id, status, recommended_watts, battery_capacity, inverter_sizewatts, number_ofpanels, created_at) FROM stdin;
\.


--
-- Data for Name: orders_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders_items (orderitems_id, order_id, product_id, quantity, unit_price) FROM stdin;
\.


--
-- Data for Name: product; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product (product_id, product_name, product_type, description, capacity, price, quantity) FROM stdin;
1	Inverter	All in one stackable power station RPS series	Off-grid inverter with 5Kw, MPPT: 120-430v, 80A, AC Voltage: 220V with wifi modules and parallel fuctions, LFP cell battery one module 5Kwh(48V, 100Ah)	5kw + 5kwh	140000.00	120
2	Inverter	All in one stackable power station RPS series	Off-grid inverter with 5Kw, MPPT: 120-430v, 80A, AC Voltage: 220V with wifi modules and parallel fuctions, LFP cell battery one module 5Kwh(48V, 100Ah)	5kw +10kwh	222000.00	80
3	Inverter	All in one stackable power station RPS series	Off-grid inverter with 5Kw, MPPT: 120-430v, 80A, AC Voltage: 220V with wifi modules and parallel fuctions, LFP cell battery one module 5Kwh(48V, 100Ah)	5kw + 15kwh	304000.00	68
4	Inverter	phoenix series inverter	Dual pure sine wave AC output, compatible with the battery type: 48VDC lithium/lead-acid, MPPT Range : 120V - 450Vdc, Charger(PV/AC) MPPT 100A/6000W, PV input current 18A, Max PV Open circuit Voltage (VDC) :500V, WIFI/APP remote monitoring optional.	6kw	41800.00	56
5	Inverter	phoenix series inverter	Dual pure sine wave AC output, compatible with the battery type: 48VDC lithium/lead-acid, MPPT Range : 120V - 450Vdc, Charger(PV/AC) MPPT 100A/6000W, PV input current 18A, Max PV Open circuit Voltage (VDC) :500V, WIFI/APP remote monitoring optional.	6kw-p	44000.00	28
6	Inverter	phoenix series inverter	Dual pure sine wave AC output, compatible with the battery type: 48VDC lithium/lead-acid, MPPT Range : 120V - 450Vdc, Charger(PV/AC) MPPT 100A/6000W, PV input current 18A, Max PV Open circuit Voltage (VDC) :500V, WIFI/APP remote monitoring optional, Works with or without a battery, Supports lithium battery activation wake-up function.	11kw	86000.00	52
7	Battery	Energy storage battery-phoenix series	Brand new A grade cell. cycle time 6000Cycles(25øC, 0.2C, 80%). 5 years warranty and a 10 years life design. Supports 16 battery packs. At maximum charge it can discharge current:100Ah. with WIFI/Bluetooth	5.12kwh/51.2v 100Ah/ 24V 200Ah	85000.00	67
8	Battery	Energy storage battery-phoenix series	Brand new A grade cell. cycle time 6000Cycles(25øC, 0.2C, 80%). 5 years warranty and a 10 years life design. Supports 16 battery packs. At maximum charge it can discharge current:100Ah. with WIFI/Bluetooth	10.24kwh/ 51.2V 200Ah	165000.00	54
9	Battery	BMR Battery	Brand new A grade cell. cycle time 6000Cycles(25øC, 0.2C, 80%). 5 years warranty and a 10 years life design. Supports 16 battery packs. At maximum charge it can discharge current:100Ah. with WIFI/Bluetooth. 3U rack-mount chaszis design. Option for telecom base (48V)	4B-100	85000.00	39
10	Battery	BMF Battery	Brand new A grade cell. cycle time 6000Cycles(25øC, 0.2C, 80%). 5 years warranty and a 10 years life design. Supports 16 battery packs.At maximum charge it can discharge current:200Ah. With WIFi/BT	BMF51314-200A-WB	235000.00	72
11	Battery	RES Series ALL in one(combo)	Brand new A grade EVE Cells. 4000cyclesand @0.5C charge/discharge. MAX AC charging current:20A. 40A is the max solar charging current. 2 years warranty	1Kw + 1.28kwh	42000.00	23
12	Battery	RES Series ALL in one(combo)	Brand new A grade EVE Cells. 4000cyclesand @0.5C charge/discharge. MAX AC charging current:20A. 40A is the max solar charging current. 2 years warranty	1Kw + 2.56kwh	66500.00	17
13	Solar panels	MONO SOLAR PANELS	560W/2278*1134*30(MM)	560W	8960.00	132
14	Solar panels	MONO SOLAR PANELS	1700*1134*30(MM)	400W	7200.00	127
15	Solar panels	MONO SOLAR PANELS	 1760*1052*30(MM)	350W	7000.00	92
16	Solar panels	MONO SOLAR PANELS	 1480*1134*30(MM)	340W	6800.00	88
17	Solar panels	MONO SOLAR PANELS	 1430*1046*35(MM)	300W	6300.00	73
18	Solar panels	MONO SOLAR PANELS	 1885*770*35	300W	6300.00	78
19	Solar panels	MONO SOLAR PANELS	 1420*700*35(MM)	250W	5500.00	64
20	Solar panels	MONO SOLAR PANELS	 1310*770*30(MM)	200W	4400.00	69
21	Solar panels	MONO SOLAR PANELS	1050*1000*30(MM)	150W	3450.00	54
22	Solar panels	MONO SOLAR PANELS	-	100W	2400.00	58
23	Solar panels	MONO SOLAR PANELS	780*670*30(MM)	80W	2000.00	77
24	Solar panels	MONO SOLAR PANELS	 665*540*20(MM)	60W	1500.00	85
\.


--
-- Data for Name: solar_calculation; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.solar_calculation (calculation_id, user_id, monthlybill, roof_area, sun_hours, recommended_watts, battery_capacity, inverter_sizewatts, number_ofpanels, calculation_date) FROM stdin;
1	1	3000	500.00	5	1200	200	1500	3	2026-04-09 12:36:47.772925
2	1	600	500.00	5	400	200	1000	1	2026-04-09 17:02:37.243466
3	1	400	150.00	5	400	100	1000	1	2026-04-20 16:29:03.20443
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, full_name, email, phone, role, password, createdate) FROM stdin;
1	Rosemary Wanjiru	ngugi.wanjiruh@gmail.com	0713842951	customer	$2b$10$oCipdrF12o3Eqwf28iYNBuAwDggBQtYdzVY0TFQ0B/lbvYelJvYVK	2026-04-09 12:36:04.627842
\.


--
-- Name: employee_employee_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employee_employee_id_seq', 11, true);


--
-- Name: orders_items_orderitems_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_items_orderitems_id_seq', 1, false);


--
-- Name: orders_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_order_id_seq', 1, false);


--
-- Name: product_product_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_product_id_seq', 24, true);


--
-- Name: solar_calculation_calculation_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.solar_calculation_calculation_id_seq', 3, true);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 1, true);


--
-- Name: employee employee_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employee
    ADD CONSTRAINT employee_pkey PRIMARY KEY (employee_id);


--
-- Name: orders_items orders_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders_items
    ADD CONSTRAINT orders_items_pkey PRIMARY KEY (orderitems_id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (order_id);


--
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (product_id);


--
-- Name: solar_calculation solar_calculation_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.solar_calculation
    ADD CONSTRAINT solar_calculation_pkey PRIMARY KEY (calculation_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: orders_items orders_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders_items
    ADD CONSTRAINT orders_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(product_id);


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: solar_calculation solar_calculation_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.solar_calculation
    ADD CONSTRAINT solar_calculation_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- PostgreSQL database dump complete
--

\unrestrict XqdI9bxTafNPEIsfaqNtWpGAZsZw23CAnuIsLzs52eefSVd1UqOWertZ7H8cTXa

