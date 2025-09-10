# A1Pal Deployment Guide

## Overview

This guide covers deploying A1Pal to production using Vercel and Supabase.

## Prerequisites

- Vercel account
- Supabase project (production)
- GitHub repository
- GitHub Personal Access Token with Models access

## Production Setup

### 1. Supabase Production Database

#### Create Production Project
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create new project for production
3. Note the project URL and anon key

#### Run Database Migrations
\`\`\`sql
-- Execute in Supabase SQL Editor
-- Copy content from scripts/001_create_database_schema.sql
-- Copy content from scripts/002_create_profile_trigger.sql
\`\`\`

#### Configure Authentication
1. Enable Email authentication
2. Set up redirect URLs:
   - `https://yourdomain.com/auth/callback`
   - `http://localhost:3000/auth/callback` (for development)

### 2. Vercel Deployment

#### Connect Repository
1. Go to [Vercel Dashboard](https://vercel.app)
2. Import your GitHub repository
3. Configure build settings:
   - Framework: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`

#### Environment Variables
Add these in Vercel dashboard:

\`\`\`env
# Supabase (Production)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key

# AI Integration
GITHUB_TOKEN=your_github_token

# Optional: Custom redirect for development
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback
\`\`\`

### 3. Domain Configuration

#### Custom Domain (Optional)
1. Add custom domain in Vercel
2. Update DNS records
3. Update Supabase auth redirect URLs

#### SSL Certificate
- Automatically handled by Vercel
- Verify HTTPS is working

## Performance Optimization

### Database Optimization
\`\`\`sql
-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_study_sets_user_id ON study_sets(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_study_set_id ON flashcards(study_set_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_user_id ON quiz_results(user_id);
\`\`\`

### Caching Strategy
- Static assets cached by Vercel CDN
- API responses use appropriate cache headers
- Client-side caching for study sessions

## Monitoring & Analytics

### Error Tracking
Consider integrating:
- Sentry for error monitoring
- Vercel Analytics for performance
- Supabase logs for database monitoring

### Health Checks
\`\`\`typescript
// Add to app/api/health/route.ts
export async function GET() {
  return Response.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  })
}
\`\`\`

## Security Considerations

### Environment Variables
- Never commit secrets to repository
- Use Vercel's secure environment variables
- Rotate keys regularly

### Database Security
- Row Level Security (RLS) enabled
- Service role key kept secure
- Regular security updates

### API Security
- Rate limiting (consider Vercel's built-in limits)
- Input validation on all endpoints
- CORS configuration for production domains

## Backup Strategy

### Database Backups
- Supabase automatic backups (Pro plan)
- Manual exports for critical data
- Test restore procedures

### Code Backups
- GitHub repository as source of truth
- Tag releases for rollback capability

## Troubleshooting

### Common Issues

#### Build Failures
\`\`\`bash
# Check build logs in Vercel dashboard
# Common fixes:
npm run build  # Test locally first
npm run type-check  # Fix TypeScript errors
\`\`\`

#### Database Connection Issues
- Verify environment variables
- Check Supabase project status
- Validate connection strings

#### Authentication Problems
- Confirm redirect URLs in Supabase
- Check JWT secret configuration
- Verify email templates

### Debug Mode
Enable debug logging in production:
\`\`\`env
NEXT_PUBLIC_DEBUG=true
\`\`\`

## Rollback Procedures

### Quick Rollback
1. Go to Vercel dashboard
2. Find previous successful deployment
3. Promote to production

### Database Rollback
1. Use Supabase point-in-time recovery
2. Or restore from manual backup
3. Update application if schema changed

## Maintenance

### Regular Tasks
- Monitor error rates
- Review performance metrics
- Update dependencies monthly
- Backup critical data weekly

### Updates
\`\`\`bash
# Update dependencies
npm update
npm audit fix

# Test thoroughly before deploying
npm run test
npm run build
\`\`\`

## Scaling Considerations

### Database Scaling
- Monitor connection usage
- Consider read replicas for heavy read workloads
- Optimize queries with EXPLAIN ANALYZE

### Application Scaling
- Vercel handles auto-scaling
- Monitor function execution times
- Consider edge functions for global performance

## Support

For deployment issues:
- Check Vercel documentation
- Review Supabase status page
- Contact support if needed

Emergency contacts:
- Developer: timothyododo@gmail.com
- Repository: https://github.com/darlingtim/A1Pal
\`\`\`
\`\`\`

```json file="" isHidden
