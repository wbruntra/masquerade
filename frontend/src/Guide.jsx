const Guide = ({ handleClose }) => {
  return (
    <div className="container">
      <h2>How to Play Masquerade</h2>

      <h4>Overview</h4>
      <p>
        Masquerade is a bluffing game where you don't know your own role — but you can try to figure it out, swap it, or just lie about it. Each turn you secretly look at your card, swap it with someone, or announce a role and hope nobody else claims it.
      </p>

      <h4>Setup</h4>
      <ul>
        <li>Each player gets a secret role card.</li>
        <li>Everyone starts with 6 coins.</li>
        <li>1 coin is placed on the courthouse.</li>
      </ul>

      <h4>Your Turn</h4>
      <p>On your turn, choose one action:</p>
      <ol>
        <li>
          <strong>Look at your card</strong> — secretly check your role, then end your turn.
        </li>
        <li>
          <strong>Swap cards</strong> — choose another player (or a middle card) and swap your role with theirs. You may look at your new card, but you don't have to.
        </li>
        <li>
          <strong>Announce a role</strong> — declare "I am the [character]!" (e.g. "I am the King!"). This is the heart of the game — you can announce <em>any</em> role, even one you don't have, even without knowing your own card.
        </li>
      </ol>

      <h4>Responding to an Announcement</h4>
      <p>
        When a player announces they are a character, every other player, in turn starting from the one on their left and going clockwise, has the option to respond:
      </p>
      <ul>
        <li>
          <strong>"No, I am the [character]!"</strong> — you claim to be the <em>same</em> character the active player announced. You are not saying they are lying; you are saying <em>you</em> are also that character.
        </li>
        <li>
          <strong>Pass</strong> — you do not claim to be that character. The opportunity moves to the next player.
        </li>
      </ul>

      <h4>What Happens Next?</h4>
      <ul>
        <li>
          <strong>If no one claims to be the character</strong>, the announcing player applies the power of that character <em>without revealing their card</em>. You can successfully use the power of any character without actually being that character, even without knowing who you are.
        </li>
        <li>
          <strong>If one or more other players claim to be that character</strong>, all concerned players (the one who made the announcement and every other claimant) reveal their cards.
          <ul>
            <li>If one of the players <em>is</em> indeed the announced character, that player immediately uses the character's power (even if it is not their turn).</li>
            <li>Then, all the <em>other</em> players who had falsely claimed to be the announced character pay a fine of <strong>1 gold coin</strong> to the courthouse.</li>
            <li>Finally, all players turn their cards face down again.</li>
          </ul>
        </li>
        <li>
          <strong>If no one was the announced character at all</strong> (not even the original announcer), nothing happens — no power is used, and no one is fined.
        </li>
      </ul>

      <h4>Role Actions</h4>
      <ul>
        <li><strong>King</strong> — Take 3 coins from the bank.</li>
        <li><strong>Queen</strong> — Take 2 coins from the bank.</li>
        <li><strong>Judge</strong> — Take all coins from the courthouse.</li>
        <li><strong>Bishop</strong> — Take 2 coins from the richest player (you choose if tied).</li>
        <li><strong>Witch</strong> — Swap your total coins with another player.</li>
        <li><strong>Thief</strong> — Take 1 coin from each player on your left and right. You gain 2 total.</li>
        <li><strong>Cheat</strong> — If you have 10+ coins when announcing the Cheat, you instantly win.</li>
      </ul>

      <h4>Winning</h4>
      <p>
        The first player to reach <strong>13 coins</strong> wins the game. You can also win instantly by announcing the <strong>Cheat</strong> when you have 10 or more coins.
      </p>

      <h4>Tips</h4>
      <ul>
        <li>Pay attention to who swaps with whom — it reveals information.</li>
        <li>The courthouse fills up when players falsely claim roles. Calling Judge at the right time can be huge.</li>
        <li>You can announce a role you don't actually have — but if someone else also claims it and turns out to be the real one, you'll lose a coin.</li>
        <li>If nobody has the announced role (not even the announcer), everyone is safe but nobody gets the effect.</li>
        <li>Remember: claiming a role is not the same as accusing someone of lying. You are simply saying "I am also that character."</li>
      </ul>

      <button onClick={handleClose} className="btn btn-outline-dark">
        Back
      </button>
    </div>
  )
}

export default Guide
