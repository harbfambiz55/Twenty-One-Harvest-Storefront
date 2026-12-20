const offerings = [
  {
    number: '01',
    name: 'Farm Fresh Eggs',
    description: 'Fresh eggs from our farm, available by the dozen or in an 18-pack.',
    price: '$6 / dozen · $10 / 18-pack',
    availability: 'Confirm availability',
    href: '#farmstand',
  },
  {
    number: '02',
    name: 'Whole Farm-Raised Chicken',
    description: 'Whole chickens offered by pre-order, with final weight confirmed after harvest.',
    price: '$10 deposit · $6.99/lb at harvest',
    availability: 'Pre-order information',
    href: '#farmstand',
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Twenty One Harvest Co. home">
          <span>TWENTY ONE</span>
          <span>HARVEST CO.</span>
          <i aria-hidden="true">✳</i>
        </a>
        <nav aria-label="Main navigation">
          <a href="#top">Home</a>
          <a href="#farmstand">Farmstand</a>
          <a href="#our-farm">Our Farm</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero-art" role="img" aria-label="A place reserved for the farm's authentic chicken and flowers photograph">
          <div className="image-note">A little more of the good things</div>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">FROM OUR FARM TO YOUR TABLE</p>
          <h1 id="hero-title">Raised with care.<br /><em>Shared with you.</em></h1>
          <p>Thoughtful farmstand offerings, rooted in the everyday work of caring for the land and the animals who call it home.</p>
          <a className="text-link" href="#farmstand">Explore the farmstand <span aria-hidden="true">↗</span></a>
        </div>
        <span className="hero-index">01 — THE FARMSTAND</span>
      </section>

      <section className="offerings section-wrap" id="farmstand">
        <div className="section-heading">
          <div><p className="eyebrow">THE FARMSTAND</p><h2>Good things,<br /><em>grown and raised.</em></h2></div>
          <p>Our offerings follow the rhythms of the farm. Check in for current availability before making the trip.</p>
        </div>
        <div className="offering-grid">
          {offerings.map((item) => (
            <article className="offering-card" key={item.number}>
              <div className="offering-image" aria-hidden="true"><span>{item.number}</span></div>
              <div className="offering-details">
                <p className="eyebrow">{item.availability}</p>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="offering-bottom"><strong>{item.price}</strong><a href={item.href} aria-label={`Learn about ${item.name}`}>Learn more ↗</a></div>
              </div>
            </article>
          ))}
        </div>
        <p className="availability-note">Availability and pickup arrangements are confirmed before travel. Eggs are available for farm pickup or local delivery in eligible ZIP codes. Whole chicken is farm pickup only.</p>
      </section>

      <section className="farm-story" id="our-farm">
        <div className="farm-story-image" role="img" aria-label="A place reserved for an authentic farm harvest photograph"><span>OUR FARM / 02</span></div>
        <div className="farm-story-copy">
          <p className="eyebrow">A LITTLE ABOUT US</p>
          <h2>Care in the<br /><em>everyday things.</em></h2>
          <p>Twenty One Harvest Co. is built around the simple, meaningful work of raising animals well, growing herbs and seasonal food, and making thoughtful use of what the farm provides.</p>
          <p>We believe a good farm is shaped by attention, resourcefulness, and care — one ordinary day at a time.</p>
          <a className="text-link" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="pickup-strip" id="contact">
        <p className="eyebrow">PICKUP & QUESTIONS</p>
        <h2>Let’s stay connected.</h2>
        <p>Our farm pickup location is in Pahrump, Nevada. Please confirm availability and arrangements before visiting.</p>
        <a className="button-link" href="mailto:hello@twentyoneharvestco.com">Contact the farm</a>
      </section>

      <footer><a className="footer-mark" href="#top">TWENTY ONE HARVEST CO.</a><span>Grown and raised with care.</span><span>© {new Date().getFullYear()} Twenty One Harvest Co.</span></footer>
    </main>
  );
}
