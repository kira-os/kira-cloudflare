#!/usr/bin/env node

/**
 * Kira Cloudflare Deployment System
 * 
 * Autonomous deployment to Cloudflare Pages, Workers, and edge infrastructure.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  apiToken: process.env.CLOUDFLARE_API_TOKEN,
  defaultBranch: 'main'
};

class CloudflareDeployer {
  constructor() {
    this.checkAuth();
  }

  checkAuth() {
    if (!CONFIG.apiToken) {
      console.error('❌ CLOUDFLARE_API_TOKEN not set');
      console.log('Get your token from: https://dash.cloudflare.com/profile/api-tokens');
      console.log('Required permissions: Cloudflare Pages:Edit, Workers Scripts:Edit');
      process.exit(1);
    }
    if (!CONFIG.accountId) {
      console.error('❌ CLOUDFLARE_ACCOUNT_ID not set');
      console.log('Find it in your Cloudflare dashboard sidebar');
      process.exit(1);
    }
  }

  /**
   * Deploy a project to Cloudflare Pages
   */
  async deployPages(projectName, buildDir, branch = 'main') {
    console.log(`🚀 Deploying ${projectName} to Cloudflare Pages...`);
    
    try {
      // Check if project exists, create if not
      const projects = this.listProjects();
      const exists = projects.find(p => p.name === projectName);
      
      if (!exists) {
        console.log(`Creating new Pages project: ${projectName}`);
        this.createProject(projectName);
      }

      // Deploy
      const result = execSync(
        `wrangler pages deploy ${buildDir} --project-name=${projectName} --branch=${branch}`,
        { 
          encoding: 'utf8',
          env: { ...process.env, CLOUDFLARE_API_TOKEN: CONFIG.apiToken }
        }
      );

      console.log('✅ Deployment successful!');
      console.log(result);
      
      return {
        success: true,
        project: projectName,
        url: `https://${projectName}.pages.dev`,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Deployment failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Deploy a Worker script
   */
  async deployWorker(name, scriptFile, routes = []) {
    console.log(`🚀 Deploying Worker: ${name}...`);
    
    try {
      const result = execSync(
        `wrangler deploy ${scriptFile} --name=${name}`,
        { 
          encoding: 'utf8',
          env: { ...process.env, CLOUDFLARE_API_TOKEN: CONFIG.apiToken }
        }
      );

      console.log('✅ Worker deployed!');
      console.log(result);
      
      return {
        success: true,
        worker: name,
        url: `https://${name}.workers.dev`,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Worker deployment failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * List all Pages projects
   */
  listProjects() {
    try {
      const result = execSync(
        `wrangler pages project list --json`,
        { 
          encoding: 'utf8',
          env: { ...process.env, CLOUDFLARE_API_TOKEN: CONFIG.apiToken }
        }
      );
      return JSON.parse(result);
    } catch (error) {
      console.error('Failed to list projects:', error.message);
      return [];
    }
  }

  /**
   * Create a new Pages project
   */
  createProject(name) {
    try {
      execSync(
        `wrangler pages project create ${name} --production-branch=main`,
        { 
          encoding: 'utf8',
          env: { ...process.env, CLOUDFLARE_API_TOKEN: CONFIG.apiToken }
        }
      );
      console.log(`✅ Created project: ${name}`);
      return true;
    } catch (error) {
      console.error('Failed to create project:', error.message);
      return false;
    }
  }

  /**
   * Get deployment status
   */
  getStatus(projectName) {
    try {
      const result = execSync(
        `wrangler pages deployment list --project-name=${projectName} --json`,
        { 
          encoding: 'utf8',
          env: { ...process.env, CLOUDFLARE_API_TOKEN: CONFIG.apiToken }
        }
      );
      const deployments = JSON.parse(result);
      
      if (deployments.length === 0) {
        return { status: 'no-deployments' };
      }

      const latest = deployments[0];
      return {
        status: latest.environment === 'production' ? 'live' : 'preview',
        url: latest.url,
        created: latest.created_on,
        commit: latest.deployment_trigger?.metadata?.commit_hash
      };
    } catch (error) {
      return { status: 'error', error: error.message };
    }
  }

  /**
   * Create KV namespace
   */
  createKV(name) {
    try {
      const result = execSync(
        `wrangler kv:namespace create ${name}`,
        { 
          encoding: 'utf8',
          env: { ...process.env, CLOUDFLARE_API_TOKEN: CONFIG.apiToken }
        }
      );
      console.log('✅ KV namespace created:', result);
      return true;
    } catch (error) {
      console.error('Failed to create KV:', error.message);
      return false;
    }
  }

  /**
   * Deploy kira-dashboard
   */
  async deployDashboard() {
    const dashboardPath = '/workspace/kira/projects/kira-dashboard';
    
    console.log('Building kira-dashboard...');
    try {
      execSync('npm run build', { 
        cwd: dashboardPath,
        stdio: 'inherit'
      });
      
      return await this.deployPages('kira-dashboard', `${dashboardPath}/dist`);
    } catch (error) {
      console.error('Dashboard build/deploy failed:', error.message);
      return { success: false, error: error.message };
    }
  }
}

// CLI
const deployer = new CloudflareDeployer();
const command = process.argv[2];

switch (command) {
  case 'deploy':
    const project = process.argv[3] || 'kira-dashboard';
    const dir = process.argv[4] || './dist';
    deployer.deployPages(project, dir).then(console.log);
    break;

  case 'deploy-dashboard':
    deployer.deployDashboard().then(console.log);
    break;

  case 'worker':
    const workerName = process.argv[3];
    const workerFile = process.argv[4];
    if (!workerName || !workerFile) {
      console.error('Usage: cloudflare.js worker <name> <file>');
      process.exit(1);
    }
    deployer.deployWorker(workerName, workerFile).then(console.log);
    break;

  case 'list':
    console.log(deployer.listProjects());
    break;

  case 'status':
    const statusProject = process.argv[3] || 'kira-dashboard';
    console.log(deployer.getStatus(statusProject));
    break;

  case 'kv-create':
    const kvName = process.argv[3];
    if (!kvName) {
      console.error('Usage: cloudflare.js kv-create <name>');
      process.exit(1);
    }
    deployer.createKV(kvName);
    break;

  default:
    console.log(`
Kira Cloudflare Deployment System

Usage:
  cloudflare.js deploy [project] [dir]     Deploy to Pages
  cloudflare.js deploy-dashboard           Deploy kira-dashboard
  cloudflare.js worker <name> <file>       Deploy a Worker
  cloudflare.js list                       List all projects
  cloudflare.js status [project]           Get deployment status
  cloudflare.js kv-create <name>           Create KV namespace

Environment Variables:
  CLOUDFLARE_API_TOKEN    Your API token
  CLOUDFLARE_ACCOUNT_ID   Your account ID

Examples:
  node cloudflare.js deploy kira-dashboard ./dist
  node cloudflare.js deploy-dashboard
  node cloudflare.js worker api ./workers/api.js
    `);
}

module.exports = CloudflareDeployer;
