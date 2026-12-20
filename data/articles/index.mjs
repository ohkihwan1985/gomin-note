import loveReunion from './love-reunion.mjs';
import workChange from './work-change.mjs';
import moneyLeak from './money-leak.mjs';
import moveHouse from './move-house.mjs';
import peopleFriend from './people-friend.mjs';
import healthBurnout from './health-burnout.mjs';
import loveConfess from './love-confess.mjs';
import workQuit from './work-quit.mjs';
import healthSleep from './health-sleep.mjs';
import peopleFamily from './people-family.mjs';
import loveNew from './love-new.mjs';
import moneySide from './money-side.mjs';
import peopleClub from './people-club.mjs';
import healthGym from './health-gym.mjs';

export const articles = [loveReunion, workChange, moneyLeak, moveHouse, peopleFriend, healthBurnout, loveConfess, workQuit, healthSleep, peopleFamily, loveNew, moneySide, peopleClub, healthGym].sort(
  (a, b) => a.rank - b.rank,
);

export const articleById = Object.fromEntries(articles.map((a) => [a.id, a]));
export const articleBySlug = Object.fromEntries(articles.map((a) => [a.slug, a]));
