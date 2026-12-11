import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-muted/50 dark:bg-black/50 border-t border-border py-12 mt-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold text-gradient mb-4">BYU PMA</h3>
            <p className="text-muted-foreground text-sm">
              Helping BYU students find out if product management is for them, then land the internship or job.
            </p>
            <p className="text-muted-foreground text-sm mt-2">
              A student association of the{' '}
              <a
                href="https://marriott.byu.edu"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline dark:text-secondary"
              >
                BYU Marriott School of Business
              </a>
              .
            </p>
            <div className="flex mt-4 space-x-4">
              <a href="https://instagram.com/byupmassociation" target="_blank" rel="noopener noreferrer" aria-label="BYU PMA on Instagram" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">
                {/* Instagram Icon */}
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/byu-pma/posts/?feedView=all" target="_blank" rel="noopener noreferrer" aria-label="BYU PMA on LinkedIn" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">
                {/* LinkedIn Icon */}
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>
          <div>
            <h4 className="text-foreground font-semibold mb-4">Students</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/start" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Learn about PM</Link></li>
              <li><Link to="/internship" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Internship plan</Link></li>
              <li><Link to="/full-time" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Full-time plan</Link></li>
              <li><Link to="/resources" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Prep Library</Link></li>
              <li><Link to="/events" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Events</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-foreground font-semibold mb-4">PMA</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/companies" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Partner with PMA</Link></li>
              <li><Link to="/team" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Meet the team</Link></li>
              <li><Link to="/contact" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Contact</Link></li>
              <li><Link to="/auth" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors">Officer sign in</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-foreground font-semibold mb-4">Contact</h4>
            <p className="text-muted-foreground text-sm mb-2">TNRB W310</p>
            <p className="text-muted-foreground text-sm mb-2">Brigham Young University</p>
            <p className="text-muted-foreground text-sm mb-4">Provo, UT 84602</p>
            <a href="mailto:pm-assoc@byu.edu" className="text-muted-foreground hover:text-primary dark:hover:text-white transition-colors text-sm">pm-assoc@byu.edu</a>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-muted-foreground text-sm">© {new Date().getFullYear()} BYU Product Management Association. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
