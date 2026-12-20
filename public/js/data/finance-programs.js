// Finance programs the national tech-heavy list misses. Hand-picked from the
// Financial Edge open-applications tracker (fe.training, read 2026-12-20) with each
// firm's own application link. Dates are the firm's published window where one exists.
//
// classOf: the graduating class the program is for. Ayaan is class of 2028, so his
// junior-summer internship is Summer 2027. "2028 Summer Analyst" programs are for the
// class of 2029: he is eligible only if his graduation date moves past 2028.
export const FINANCE_PROGRAMS_AS_OF = '2026-12-20';

const ib = (o) => ({ family: 'ib', tier: 'top', source: 'fe.training tracker', ...o });

export default [
  ib({ id: 'fp-db-early-2027', company: 'Deutsche Bank', title: '2027 Summer Internship, Early Recruitment (IB FIC, IBCM Coverage, IBCM Capital Markets)', url: 'https://careers.db.com/students-graduates/your-application/index?language_id=1', locs: ['NYC', 'Chicago, IL', 'SF'], terms: ['Summer 2027'], opens: '2026-12-15', deadline: '2027-01-16', classOf: 2028, ats: 'company site', noLogin: false }),
  ib({ id: 'fp-rothschild-2027', company: 'Rothschild & Co', title: 'US 2027 Global Advisory Summer Analyst', url: 'https://www.rothschildandco.com/en/careers/students-and-graduates/opportunities/us-2027-global-advisory-summer-analyst/', locs: ['NYC'], terms: ['Summer 2027'], classOf: 2028, ats: 'company site', noLogin: false }),
  ib({ id: 'fp-jef-css', company: 'Jefferies', title: '2028 IB Summer Analyst, Capital Structure Solutions', url: 'https://jefferies.tal.net/vx/lang-en-GB/mobile-0/appcentre-1/brand-4/candidate/so/pm/1/pl/2/opp/2035-2028-Investment-Banking-Summer-Analyst-Program-New-York-Capital-Structure-Solutions/en-GB', locs: ['NYC'], terms: ['Summer 2028'], classOf: 2029, ats: 'tal.net', noLogin: false }),
  ib({ id: 'fp-jef-fig', company: 'Jefferies', title: '2028 IB Summer Analyst, Financial Institutions Group', url: 'https://jefferies.tal.net/vx/lang-en-GB/mobile-0/appcentre-1/brand-4/candidate/so/pm/1/pl/2/opp/2033-2028-Investment-Banking-Summer-Analyst-Program-New-York-Financial-Institutions-Group/en-GB', locs: ['NYC'], terms: ['Summer 2028'], classOf: 2029, ats: 'tal.net', noLogin: false }),
  ib({ id: 'fp-jef-ecm', company: 'Jefferies', title: '2028 IB Summer Analyst, Equity Capital Markets', url: 'https://jefferies.tal.net/vx/lang-en-GB/mobile-0/appcentre-1/brand-4/candidate/so/pm/1/pl/2/opp/2034-2028-Investment-Banking-Summer-Analyst-Program-New-York-Equity-Capital-Markets-Group/en-GB', locs: ['NYC'], terms: ['Summer 2028'], classOf: 2029, ats: 'tal.net', noLogin: false }),
  ib({ id: 'fp-jef-latam', company: 'Jefferies', title: '2028 IB Summer Analyst, Latin America Coverage', url: 'https://jefferies.tal.net/vx/lang-en-GB/mobile-0/appcentre-1/brand-4/candidate/so/pm/1/pl/2/opp/2029-2028-Investment-Banking-Summer-Analyst-Program-New-York-Latin-America-Coverage-Group/en-GB', locs: ['NYC'], terms: ['Summer 2028'], classOf: 2029, ats: 'tal.net', noLogin: false }),
  ib({ id: 'fp-hl-nyma', company: 'Houlihan Lokey', tier: 'other', title: '2028 IB Summer Financial Analyst, NY M&A', url: 'https://hl.wd1.myworkdayjobs.com/en-US/Campus/job/New-York-NY-USA/XMLNAME-2028-Investment-Banking-Summer-Financial-Analyst--Class-of-2029----NY-M-A_R3721-1', locs: ['NYC'], terms: ['Summer 2028'], classOf: 2029, ats: 'workday', noLogin: false }),
  ib({ id: 'fp-hl-chi-fs', company: 'Houlihan Lokey', tier: 'other', title: '2028 IB Summer Financial Analyst, Chicago Financial Services', url: 'https://hl.wd1.myworkdayjobs.com/en-US/Campus/job/Chicago-IL-USA/XMLNAME-2028-Investment-Banking-Summer-Financial-Analyst--Class-of-2029----Chicago-Financial-Services_R3730-1', locs: ['Chicago, IL'], terms: ['Summer 2028'], classOf: 2029, ats: 'workday', noLogin: false }),
  ib({ id: 'fp-wf-hou-2028', company: 'Wells Fargo', title: '2028 Investment Banking Summer Internship (Houston)', url: 'https://www.wellsfargojobs.com/en/jobs/r-584479/2028-investment-banking-summer-internship-early-careers-houston/', locs: ['Houston, TX'], terms: ['Summer 2028'], classOf: 2029, ats: 'company site', noLogin: false }),
  // Boards, not single postings: the firm lists several student roles here.
  ib({ id: 'fp-citi-board', company: 'Citi', title: 'Early Career board: banking internships and analyst programs', url: 'https://jobs.citi.com/search-jobs?acm=ALL&alrpm=ALL&ascf=%5b%7B%22key%22:%22custom_fields.CustomTheme%22,%22value%22:%22Early+Career%22%7D%5d', locs: ['NYC'], terms: ['N/A'], board: true, ats: 'company site', noLogin: false }),
  ib({ id: 'fp-piper-board', company: 'Piper Sandler', tier: 'other', title: 'Student programs board (middle-market bank)', url: 'https://www.pipersandler.com/careers/students', locs: ['NYC', 'Minneapolis, MN'], terms: ['N/A'], board: true, ats: 'company site', noLogin: false }),
  ib({ id: 'fp-pwp-board', company: 'Perella Weinberg Partners', title: 'Intern and graduate recruiting board', url: 'https://pwpartners.com/careers/intern-graduate-recruitment/', locs: ['NYC'], terms: ['N/A'], board: true, ats: 'company site', noLogin: false }),
  ib({ id: 'fp-mufg-board', company: 'MUFG', tier: 'other', title: 'Early Careers board (Americas)', url: 'https://mufgub.wd3.myworkdayjobs.com/en-US/MUFG-EarlyCareers', locs: ['NYC', 'Jersey City, NJ'], terms: ['N/A'], board: true, ats: 'workday', noLogin: false }),
];
