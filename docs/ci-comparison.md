# Azure Pipelines vs Jenkins

Both run the same checks on this repository: install with `npm ci`, audit production dependencies, run the 33 backend tests, lint and build the frontend. The difference is not *what* they check but *who runs and maintains them*. Azure Pipelines is defined in [`azure-pipelines.yml`](../azure-pipelines.yml); Jenkins in [`Jenkinsfile`](../Jenkinsfile), running locally from [`jenkins/compose.yml`](../jenkins/compose.yml).

## What I noticed

- **Azure reacts on its own.** A pull request starts a run, and merging into `main` starts another one. I did not have to tell it which branch to build.
- **Azure keeps secrets away from pull requests.** On a pull request the image job only builds; the login and push steps are skipped. Only a run on `main` may use the registry token.
- **My Jenkins job builds one branch I chose.** To test a branch I changed the branch name in the job and built by hand, then set it back to `main`. On `main` it checks GitHub for new commits every 5 minutes, because GitHub cannot reach a laptop.

That last point is a choice I made, not a limit of Jenkins. A *Multibranch Pipeline* job (with the GitHub Branch Source plugin) finds every branch and pull request by itself and builds them the way Azure does. I kept a single-branch job to keep the setup small.

## Side by side

| | Azure Pipelines | Jenkins (this setup) |
| --- | --- | --- |
| Who runs the server | Microsoft | Me: controller and agent containers on my laptop |
| Who updates it | Microsoft | Me: Jenkins, its plugins and the agent image |
| Pipeline file | YAML | Groovy (declarative) |
| Starts a build | Pull request or push, through the GitHub app | Polls GitHub every 5 minutes; no webhooks without a public address |
| Pull requests | Built automatically, status shown on GitHub, can block merging | Not built in this setup (a multibranch job could) |
| Secrets on pull requests | Steps that use them are skipped | No secrets needed by this pipeline |
| Test results | Tests tab, from the JUnit report | Test Result page, from the JUnit report |
| When my laptop is off | Keeps working | Nothing runs |
| Cost here | Free tier: one hosted job, 1,800 minutes a month; jobs can wait in a queue | Free; uses my laptop's resources |
| Proven to block a broken change | Yes: red pipeline, GitHub refused the merge | Yes: red build at the test stage |

## Why both

Azure Pipelines is the required check: it is always on and tied to GitHub's merge button. Jenkins is here to learn how a self-run CI server works: a controller that only coordinates, an agent that does the work, no Docker socket for either, and every update my own job. Many companies still run Jenkins, and it is the same pipeline in a different tool.
