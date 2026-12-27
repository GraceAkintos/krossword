// Privacy Policy and Terms of Service. These describe what the app actually does today: no
// accounts, no analytics, no ads, no cookies, and nothing sent by the game itself.
// Review by a qualified attorney is required before launch (see docs/legal/COMPLIANCE-MATRIX.md).
import type { ReactNode } from 'react'
import { OWNER, ownerText, POLICY_LAST_UPDATED } from './owner'

export interface LegalDoc {
  title: string
  body: ReactNode
}

const publisher = ownerText(OWNER.publisher, 'Publisher name')
const contact = OWNER.contactEmail ? (
  <a href={`mailto:${OWNER.contactEmail}`}>{OWNER.contactEmail}</a>
) : (
  ownerText(null, 'Contact email')
)

function hostingLogs(): ReactNode {
  if (OWNER.hostingLogsEnabled === false) {
    return <p>We have not switched on access logging for the site, so we don't keep records of individual visits.</p>
  }
  if (OWNER.hostingLogsEnabled === true) {
    return (
      <p>
        We keep access logs (which include IP addresses, browser type and pages requested) to keep the site running
        and secure. [Retention period: to be added before launch.]
      </p>
    )
  }
  return <p className="note">[Hosting access logs: whether they are enabled, and for how long they're kept, to be confirmed before launch.]</p>
}

export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  body: (
    <>
      <p className="note">Last updated: {POLICY_LAST_UPDATED}</p>
      <h2>The short version</h2>
      <ul>
        <li>Krossworld! has no accounts, no advertising, no analytics and no cookies.</li>
        <li>The game doesn't send your name, avatar, progress or anything you do in it to us or anyone else.</li>
        <li>Your game data is stored only in your browser on this device, and you can delete it at any time.</li>
      </ul>

      <h2>Who we are</h2>
      <p>
        Krossworld! is published by {publisher}. You can contact us about privacy at {contact}.
      </p>

      <h2>What is stored on your device</h2>
      <p>
        To remember what you ask the game to remember, Krossworld! saves the following in your browser's local
        storage on this device:
      </p>
      <ul>
        <li>your explorer's display name and avatar choices, and the same for your pass-and-play rival;</li>
        <li>your adventure progress (finished levels and collected keys) and your hint balance;</li>
        <li>games in progress, so a reload doesn't lose them;</li>
        <li>your settings (animation, clue size and turn screen).</li>
      </ul>
      <p>
        The app also keeps a copy of its own files (code, pictures and puzzles) using a service worker, so it works
        offline. That copy contains no information about you.
      </p>
      <p>
        This data never leaves your device through the game. We can't see it, and it isn't linked to you. Remove it
        any time in <b>Settings → Delete all data on this device</b>, or by clearing this site's data in your
        browser. Uninstalling the app or clearing site data removes it too.
      </p>

      <h2>When you load the game</h2>
      <p>
        The game is delivered by Amazon Web Services (Amazon S3 and Amazon CloudFront). Like any website, your
        browser has to send your IP address and basic technical details (such as your browser type and the files
        requested) to download the game. Amazon processes this to deliver the files and protect the service.
      </p>
      {hostingLogs()}

      <h2>What we don't do</h2>
      <ul>
        <li>We don't use cookies, advertising, analytics, tracking pixels or social media plugins.</li>
        <li>We don't load fonts, scripts or images from other companies' servers.</li>
        <li>We don't sell or share personal information, and we don't track you across other websites.</li>
        <li>
          Because we don't track you, "Do Not Track" and Global Privacy Control signals don't change anything: there is
          no tracking to turn off.
        </li>
      </ul>

      <h2>Children</h2>
      <p>
        Krossworld! is a word game for a general audience. We don't knowingly collect personal information from
        anyone, including children: a display name typed into the game stays on the device. We suggest players use a
        nickname rather than their real name. If you believe a child has sent us personal information (for example
        by email), contact us and we'll delete it.
      </p>

      <h2>Your choices and rights</h2>
      <p>
        You control everything the game stores and can delete it as described above. Depending on where you live,
        you may have rights to access or delete personal information an organisation holds about you. Apart from
        anything you send us yourself (such as a support email) and any hosting logs described above, we hold no
        personal information about players. To make a request, contact us at {contact}.
      </p>

      <h2>Emails to support</h2>
      <p>
        If you email us, we use your address and message only to reply and keep a record of the conversation.
        [Retention period: to be added before launch.]
      </p>

      <h2>Future features</h2>
      <p>
        If we add online accounts, online matches, advertising or purchases, we'll update this policy before those
        features go live and ask for your consent where the law requires it.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We'll post any changes here and update the date at the top. Significant changes will also be pointed out in
        the game.
      </p>
    </>
  ),
}

export const TERMS: LegalDoc = {
  title: 'Terms of Service',
  body: (
    <>
      <p className="note">Last updated: {POLICY_LAST_UPDATED}</p>
      <h2>Agreement</h2>
      <p>
        These terms apply to the Krossworld! game, published by {publisher}. By playing, you agree to them. If you
        don't agree, please don't use the game. If you are not yet an adult where you live, please use Krossworld!
        with a parent or guardian's permission.
      </p>

      <h2>Using Krossworld!</h2>
      <p>
        Krossworld! is free to play. We give you a personal, non-exclusive, non-transferable permission to use it for
        your own entertainment. Please don't misuse it: for example, don't try to disrupt the service, overload the
        site or get around its security.
      </p>

      <h2>Puzzle content</h2>
      <p>
        Puzzles are generated by computer from the Open English WordNet dictionary, and some clues and hints were
        drafted with an AI model and checked automatically. We review content, but clues can still be imperfect.
        If you spot a mistake or something inappropriate, please tell us at {contact}.
      </p>

      <h2>Ownership</h2>
      <p>
        The Krossworld! name, logo, characters, artwork and code belong to {publisher}. Third-party components (the
        word data, font and software libraries) are used under their own licences, listed in the{' '}
        <a href="#/credits">credits</a>. Nothing in these terms gives you rights to our name or logo.
      </p>

      <h2>Your data</h2>
      <p>
        Your progress is stored on your device only (see the <a href="#/privacy">Privacy Policy</a>). We can't
        recover it if it's deleted, and it doesn't transfer between devices.
      </p>

      <h2>No purchases or advertising</h2>
      <p>Krossworld! currently has no purchases and no advertising. If that changes, these terms will be updated first.</p>

      <h2>Availability and changes</h2>
      <p>
        We may update, change or stop offering the game at any time. We'll update these terms when needed and change
        the date at the top.
      </p>

      <h2>Disclaimer</h2>
      <p>
        Krossworld! is provided "as is" and "as available". To the fullest extent the law allows, we don't make
        promises about the game beyond those in these terms, and we aren't responsible for indirect or consequential
        losses. Nothing in these terms limits rights you have under consumer protection laws that can't be excluded.
      </p>

      <h2>Governing law</h2>
      <p>{ownerText(OWNER.governingLaw, 'Governing law and venue')}</p>

      <h2>Contact</h2>
      <p>Questions about these terms: {contact}.</p>
    </>
  ),
}
