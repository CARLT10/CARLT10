import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROFILE_DIR = __dirname;
const CONFIG_PATH = path.join(PROFILE_DIR, 'config.json');
const DATA_DIR = path.join(PROFILE_DIR, 'data');
const OUTPUT_PATH = path.join(DATA_DIR, 'github.json');

const GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const QUERY = `
query($username: String!) {
  user(login: $username) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            color
          }
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: UPDATED_AT, direction: DESC}) {
      nodes {
        name
        url
        description
        primaryLanguage {
          name
          color
        }
        languages(first: 20, orderBy: {field: SIZE, direction: DESC}) {
          nodes {
            name
            color
          }
          totalSize
        }
        stargazerCount
        forkCount
        updatedAt
        isPrivate
      }
    }
    followers {
      totalCount
    }
    pullRequests(first: 100, states: [OPEN, CLOSED, MERGED]) {
      totalCount
    }
    issues(first: 100, states: [OPEN, CLOSED]) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
    }
  }
}
`;

async function fetchGitHubData(username, token) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'github-profile-cards'
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { username }
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`GitHub API error: ${response.status} ${error}`);
  }

  const result = await response.json();

  if (result.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(result.errors, null, 2)}`);
  }

  return result.data.user;
}

function processContributionCalendar(calendar) {
  const weeks = calendar.weeks || [];
  const days = [];
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  for (const week of weeks) {
    for (const day of week.contributionDays) {
      const count = day.contributionCount;
      days.push({
        date: day.date,
        count,
        color: day.color
      });

      if (count > 0) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    }
  }

  // Calculate current streak (from most recent day backwards)
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      currentStreak++;
    } else if (currentStreak === 0) {
      // Skip trailing zeros
      continue;
    } else {
      break;
    }
  }

  return {
    totalContributions: calendar.totalContributions,
    days,
    currentStreak,
    longestStreak
  };
}

function processLanguages(repos) {
  const langSizes = {};
  let totalSize = 0;

  for (const repo of repos) {
    if (repo.languages) {
      for (const lang of repo.languages.nodes) {
        const size = repo.languages.totalSize > 0
          ? Math.round((lang.name.length / repo.languages.totalSize) * 10000) // approximate
          : 0;
        langSizes[lang.name] = (langSizes[lang.name] || 0) + size;
        totalSize += size;
      }
    }
  }

  // Convert to percentages
  const percentages = {};
  for (const [lang, size] of Object.entries(langSizes)) {
    percentages[lang] = totalSize > 0 ? Math.round((size / totalSize) * 100) : 0;
  }

  return percentages;
}

function generateSampleData() {
  return {
    contributions: {
      totalContributions: 0,
      days: [],
      currentStreak: 0,
      longestStreak: 0
    },
    repos: [],
    stats: {
      commits: 0,
      pullRequests: 0,
      issues: 0,
      stars: 0,
      repos: 0,
      followers: 0
    },
    languages: {},
    sampleData: true
  };
}

async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    console.log('No GITHUB_TOKEN found. Using sample data.');
    const sampleData = generateSampleData();
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sampleData, null, 2));
    console.log(`Sample data written to ${OUTPUT_PATH}`);
    return;
  }

  try {
    console.log(`Fetching data for ${config.username}...`);
    const userData = await fetchGitHubData(config.username, token);

    const contributions = processContributionCalendar(userData.contributionsCollection.contributionCalendar);
    const languages = processLanguages(userData.repositories.nodes);

    const output = {
      contributions,
      repos: userData.repositories.nodes.filter(r => !r.isPrivate).slice(0, 20).map(r => ({
        name: r.name,
        url: r.url,
        description: r.description,
        primaryLanguage: r.primaryLanguage,
        stars: r.stargazerCount,
        forks: r.forkCount,
        updatedAt: r.updatedAt
      })),
      stats: {
        commits: userData.contributionsCollection.totalCommitContributions,
        pullRequests: userData.pullRequests.totalCount,
        issues: userData.issues.totalCount,
        stars: userData.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
        repos: userData.repositories.nodes.filter(r => !r.isPrivate).length,
        followers: userData.followers.totalCount
      },
      languages,
      sampleData: false
    };

    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));
    console.log(`Data written to ${OUTPUT_PATH}`);
    console.log(`Total contributions: ${contributions.totalContributions}`);
    console.log(`Current streak: ${contributions.currentStreak}`);
    console.log(`Longest streak: ${contributions.longestStreak}`);
    console.log(`Repos: ${output.stats.repos}`);
    console.log(`Languages: ${Object.keys(languages).length}`);
  } catch (error) {
    console.error('Error fetching data:', error.message);
    console.log('Falling back to sample data...');
    const sampleData = generateSampleData();
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sampleData, null, 2));
  }
}

main();