// The same checks as azure-pipelines.yml, on a self-run Jenkins (plan step 27b).
// Runs on the Node 24 agent; the controller has no executors. No secrets are needed.
pipeline {
    agent { label 'node24' }

    options {
        timestamps()
        timeout(time: 20, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    // GitHub cannot reach a laptop, so Jenkins asks GitHub for new commits every 5 minutes instead.
    triggers {
        pollSCM('H/5 * * * *')
    }

    stages {
        stage('Backend: install') {
            steps {
                dir('backend') { sh 'npm ci' }
            }
        }
        stage('Backend: audit') {
            steps {
                // Fails on high or critical findings in production dependencies, like the Azure pipeline.
                dir('backend') { sh 'npm audit --omit=dev --audit-level=high' }
            }
        }
        stage('Backend: test') {
            steps {
                dir('backend') {
                    sh 'npx vitest run --reporter=default --reporter=junit --outputFile.junit=test-results.xml'
                }
            }
        }
        stage('Frontend: install') {
            steps {
                dir('frontend') { sh 'npm ci' }
            }
        }
        stage('Frontend: lint') {
            steps {
                dir('frontend') { sh 'npm run lint' }
            }
        }
        stage('Frontend: build') {
            steps {
                dir('frontend') { sh 'npm run build' }
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'backend/test-results.xml'
            cleanWs()
        }
    }
}
