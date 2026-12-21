const offerings = [
  {
    number: '01',
    name: 'Farm Fresh Eggs',
    description: 'Fresh eggs from our farm, available by the dozen or in an 18-pack.',
    price: '$6 / dozen · $10 / 18-pack',
    availability: 'Availability confirmed before pickup',
  },
  {
    number: '02',
    name: 'Whole Farm-Raised Chicken',
    description: 'Organically fed, whole farm-raised chickens offered by pre-order, with final weight confirmed after harvest.',
    price: '$10 deposit · $6.99/lb at harvest',
    availability: 'Pre-order',
  },
];

function productEnquiryHref(productName: string) {
  const subject = 'Farmstand enquiry: ' + productName;
  const body = [
    'Hello Twenty One Harvest Co.,',
    '',
    'I’m interested in: ' + productName + '.',
    '',
    'Please let me know about current availability and the next steps for ordering.',
    'Preferred quantity / pack size:',
    'Preferred pickup or delivery:',
    'Additional details:',
    '',
    'Thank you!',
  ].join('\n');

  return 'mailto:hello@twentyoneharvestco.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}

export default function Home() {
  return (
    <main>
      <a className="skip-link" href="#farmstand">Skip to farmstand offerings</a>
      <header className="site-header" id="top">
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

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-photo" role="img" aria-label="Seasonal garden produce, herbs and farm harvest arranged in warm natural light" />
        <div className="hero-copy">
          <p className="eyebrow">TWENTY ONE HARVEST CO.</p>
          <h1 id="hero-title">Rooted in the desert.<br />Grown with purpose.</h1>
          <p className="hero-description">A small herbal farm growing herbs and seasonal produce, with fresh eggs and organically fed, farm-raised chicken.</p>
          <a className="text-link" href="#farmstand">Visit the farmstand <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="offerings section-wrap" id="farmstand" aria-labelledby="farmstand-title">
        <div className="section-heading">
          <div><p className="eyebrow">THE FARMSTAND</p><h2 id="farmstand-title">Available from<br /><em>our farm.</em></h2></div>
          <p>Our offerings follow the rhythms of the farm. Please confirm availability and pickup arrangements before making the trip.</p>
        </div>
        <div className="offering-grid">
          {offerings.map((item) => (
            <article className="offering-card" key={item.number}>
              <div className={`offering-image offering-image-${item.number}`} role="img" aria-label={item.number === '01' ? 'Fresh farm eggs in natural shell colors' : 'Whole farm-raised chicken, prepared and packaged for farm pickup'} />
              <div className="offering-details">
                <p className="eyebrow">{item.availability}</p>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="offering-bottom"><strong>{item.price}</strong><a href={productEnquiryHref(item.name)} aria-label={`Email the farm to ask about ${item.name}`}>Enquire ↗</a></div>
              </div>
            </article>
          ))}
        </div>
        <p className="availability-note">Eggs: farm pickup or local delivery to ZIP codes 89048 and 89060 for $5 per order. Whole chicken: farm pickup only.</p>
      </section>

      <section className="farm-story" id="our-farm" aria-labelledby="farm-story-title">
        <div className="farm-story-image" role="img" aria-label="Desert harvest still life with flowers, fruit, herbs, garlic and farm eggs" />
        <div className="farm-story-copy">
          <p className="eyebrow">OUR FARM</p>
          <h2 id="farm-story-title">A small, intentional farm.</h2>
          <p>Twenty One Harvest Co. is shaped by the everyday work of caring for our animals, growing herbs and seasonal food, and making thoughtful use of what the farm provides.</p>
          <p>We believe in resourcefulness, good stewardship, and sharing what we grow and raise.</p>
          <a className="text-link" href="#contact">Connect with the farm <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="pickup-strip" id="contact" aria-labelledby="contact-title">
        <p className="eyebrow">PICKUP & QUESTIONS</p>
        <h2 id="contact-title">Contact the farm.</h2>
        <p>Farm pickup is in Pahrump, Nevada. Please confirm availability and arrangements before visiting.</p>
        <a className="button-link" href="mailto:hello@twentyoneharvestco.com">Email Twenty One Harvest Co.</a>
      </section>

      <footer><a className="footer-mark" href="#top">TWENTY ONE HARVEST CO.</a><span>Grown and raised with care.</span><span>© {new Date().getFullYear()} Twenty One Harvest Co.</span></footer>
    </main>
  );
}
