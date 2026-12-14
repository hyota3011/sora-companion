pipeline {
    agent {
        label 'Linux'
    }

    options {
        timestamps()
    }

    stages {
        stage('Install dependencies') {
            steps {
                dir('llm-ui') {
                    sh 'npm ci'
                }
            }
        }

        stage('Lint') {
            steps {
                dir('llm-ui') {
                    sh 'npm run lint'
                }
            }
        }

        stage('Test') {
            steps {
                dir('llm-ui') {
                    sh 'npm test'
                }
            }
        }

        stage('Production build') {
            steps {
                dir('llm-ui') {
                    sh 'npm run build:prod'
                }
            }
        }
    }

    post {
        success {
            archiveArtifacts artifacts: 'llm-ui/dist/**', fingerprint: true
        }
    }
}
